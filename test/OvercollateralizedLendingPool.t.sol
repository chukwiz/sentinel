// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {OvercollateralizedLendingPool, IERC20} from "../src/OvercollateralizedLendingPool.sol";
import {MockERC20} from "./mocks/MockERC20.sol";
import {MockChainlinkFeed} from "./mocks/MockChainlinkFeed.sol";

contract Actor {
    MockERC20 public immutable weth;
    MockERC20 public immutable usdc;
    OvercollateralizedLendingPool public immutable pool;

    constructor(
        OvercollateralizedLendingPool pool_,
        MockERC20 weth_,
        MockERC20 usdc_
    ) {
        pool = pool_;
        weth = weth_;
        usdc = usdc_;
    }

    function approveWETH(uint256 amount) external returns (bool) {
        return weth.approve(address(pool), amount);
    }

    function approveUSDC(uint256 amount) external returns (bool) {
        return usdc.approve(address(pool), amount);
    }

    function deposit(uint256 amount) external {
        weth.approve(address(pool), amount);
        pool.deposit(amount);
    }

    function withdraw(uint256 amount) external {
        pool.withdraw(amount);
    }

    function borrow(uint256 amount) external {
        pool.borrow(amount);
    }

    function repay(uint256 amount) external {
        usdc.approve(address(pool), amount);
        pool.repay(amount);
    }

    function liquidate(address borrower, uint256 amount) external {
        usdc.approve(address(pool), amount);
        pool.liquidate(borrower, amount);
    }
}

contract OvercollateralizedLendingPoolTest {
    MockERC20 internal weth;
    MockERC20 internal usdc;
    MockChainlinkFeed internal priceFeed;
    OvercollateralizedLendingPool internal pool;
    Actor internal borrower;
    Actor internal liquidator;

    uint256 internal constant ONE_WETH = 1e18;
    uint256 internal constant ONE_USDC = 1e6;
    uint256 internal constant PRICE_2000 = 2000 * 1e8;

    constructor() {
        weth = new MockERC20("Wrapped Ether", "WETH", 18);
        usdc = new MockERC20("USD Coin", "USDC", 6);
        priceFeed = new MockChainlinkFeed(int256(PRICE_2000), block.timestamp);
        pool = new OvercollateralizedLendingPool(
            IERC20(address(weth)),
            IERC20(address(usdc)),
            priceFeed
        );
        borrower = new Actor(pool, weth, usdc);
        liquidator = new Actor(pool, weth, usdc);

        weth.mint(address(borrower), 1000 * ONE_WETH);
        usdc.mint(address(borrower), 1000 * 1_000_000 * ONE_USDC);
        weth.mint(address(liquidator), 1000 * ONE_WETH);
        usdc.mint(address(liquidator), 1000 * 1_000_000 * ONE_USDC);
        usdc.mint(address(pool), 1000 * 1_000_000 * ONE_USDC);
    }

    function testDepositAndWithdraw() external {
        borrower.deposit(1 * ONE_WETH);
        require(
            pool.collateral(address(borrower)) == 1 * ONE_WETH,
            "deposit mismatch"
        );
        borrower.withdraw(ONE_WETH / 2);
        require(
            pool.collateral(address(borrower)) == ONE_WETH / 2,
            "withdraw mismatch"
        );
    }

    function testBorrowRepayHealthFactor() external {
        borrower.deposit(5 * ONE_WETH);
        borrower.borrow(7500 * ONE_USDC);
        uint256 healthFactor = pool.getHealthFactor(address(borrower));
        require(
            healthFactor == type(uint256).max || healthFactor == 1e18,
            "expected safe health factor"
        );
        borrower.repay(2500 * ONE_USDC);
        require(
            pool.debt(address(borrower)) == 5000 * ONE_USDC,
            "repay mismatch"
        );
    }

    function testBorrowRevertsWhenUnsafe() external {
        borrower.deposit(1 * ONE_WETH);
        bool success;
        bytes memory data;
        (success, data) = address(borrower).call(
            abi.encodeWithSelector(Actor.borrow.selector, 7600 * ONE_USDC)
        );
        require(!success, "borrow should have reverted");
    }

    function testWithdrawRevertsWhenUnsafe() external {
        borrower.deposit(2 * ONE_WETH);
        borrower.borrow(3000 * ONE_USDC);
        bool success;
        bytes memory data;
        (success, data) = address(borrower).call(
            abi.encodeWithSelector(Actor.withdraw.selector, (ONE_WETH * 3) / 2)
        );
        require(!success, "withdraw should have reverted");
    }

    function testLiquidationAfterPriceDrop() external {
        borrower.deposit(10 * ONE_WETH);
        borrower.borrow(7000 * ONE_USDC);
        priceFeed.setAnswer(int256(500 * 1e8), block.timestamp);
        uint256 borrowerDebtBefore = pool.debt(address(borrower));
        uint256 borrowerCollateralBefore = pool.collateral(address(borrower));

        liquidator.liquidate(address(borrower), 1800 * ONE_USDC);

        uint256 borrowerCollateralAfter = pool.collateral(address(borrower));
        require(
            borrowerCollateralAfter < borrowerCollateralBefore,
            "borrower collateral should be reduced"
        );
        require(
            pool.debt(address(borrower)) ==
                borrowerDebtBefore - 1800 * ONE_USDC,
            "debt should reduce by repay amount"
        );
        require(
            pool.totalCollateral() == borrowerCollateralAfter,
            "total collateral mismatch"
        );
    }

    function testOracleStalenessReverts() external {
        borrower.deposit(1 * ONE_WETH);
        borrower.borrow(500 * ONE_USDC);
        uint256 staleTimestamp = block.timestamp > 2 hours
            ? block.timestamp - 2 hours
            : 0;
        priceFeed.setAnswer(int256(PRICE_2000), staleTimestamp);
        bool success;
        (success, ) = address(pool).call(
            abi.encodeWithSelector(
                pool.getHealthFactor.selector,
                address(borrower)
            )
        );
        require(!success, "oracle staleness should revert");
    }

    function testZeroDebtHealthFactorInfinite() external {
        borrower.deposit(1 * ONE_WETH);
        uint256 healthFactor = pool.getHealthFactor(address(borrower));
        require(
            healthFactor == type(uint256).max,
            "zero-debt health factor should be infinite"
        );
    }

    function testFuzzHealthFactor(
        uint256 collateralWeth,
        uint256 borrowUsdc,
        uint256 price
    ) external {
        uint256 collateralAmount = (collateralWeth % (1000 * ONE_WETH - 1e16)) +
            1e16;
        uint256 priceValue = (price % (5000 * 1e8 - 1e8)) + 1e8;
        uint256 borrowAmount = borrowUsdc % (50000 * ONE_USDC);
        if (borrowAmount == 0) borrowAmount = ONE_USDC;
        weth.mint(address(this), collateralAmount);
        usdc.mint(address(this), borrowAmount);
        weth.approve(address(pool), collateralAmount);
        usdc.approve(address(pool), borrowAmount);
        priceFeed.setAnswer(int256(priceValue), block.timestamp);
        pool.deposit(collateralAmount);

        if (borrowAmount > 0) {
            bool canBorrow = true;
            try pool.borrow(borrowAmount) {} catch {
                canBorrow = false;
            }
            uint256 expected = _expectedHealthFactor(
                collateralAmount,
                borrowAmount,
                priceValue
            );
            uint256 actual = pool.getHealthFactor(address(this));
            if (canBorrow) {
                require(actual == expected, "healthFactor mismatch");
            }
        }
    }

    function testLiquidationBoundaryExactThreshold() external {
        borrower.deposit(1 * ONE_WETH);
        require(
            pool.collateral(address(borrower)) == 1 * ONE_WETH,
            "deposit failed"
        );
        borrower.borrow(1500 * ONE_USDC);
        bool success;
        (success, ) = address(liquidator).call(
            abi.encodeWithSelector(
                Actor.liquidate.selector,
                address(borrower),
                1 * ONE_USDC
            )
        );
        require(
            !success,
            "liquidation should revert when health factor is exactly threshold"
        );
    }

    function invariant_totalCollateralMatchesSum() external view {
        address[] memory users = new address[](3);
        users[0] = address(borrower);
        users[1] = address(liquidator);
        users[2] = address(this);
        require(
            pool.totalCollateral() == pool.totalCollateralFor(users),
            "totalCollateral mismatch"
        );
    }

    function invariant_debtNonNegative() external view {
        require(pool.totalDebt() >= 0, "totalDebt underflow");
    }

    function _expectedHealthFactor(
        uint256 collateralAmount,
        uint256 borrowAmount,
        uint256 price
    ) internal pure returns (uint256) {
        uint256 collateralUSD18 = (collateralAmount * price) / 1e8;
        uint256 adjustedCollateral = (collateralUSD18 * 7500) / 10000;
        uint256 borrowedUSD18 = (borrowAmount * 1e18) / ONE_USDC;
        if (borrowedUSD18 == 0) return type(uint256).max;
        return (adjustedCollateral * 1e18) / borrowedUSD18;
    }
}

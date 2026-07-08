// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {AggregatorV3Interface} from "./interfaces/AggregatorV3Interface.sol";

contract OvercollateralizedLendingPool {
    uint256 public constant COLLATERAL_FACTOR_BPS = 7500;
    uint256 public constant CLOSE_FACTOR_BPS = 5000;
    uint256 public constant LIQUIDATION_BONUS_BPS = 11000;
    uint256 public constant PRICE_FEED_STALENESS_SECONDS = 1 hours;
    uint256 public constant HEALTH_FACTOR_PRECISION = 1e18;
    uint256 public constant USDC_DECIMALS = 1e6;
    uint256 public constant PRICE_DECIMALS = 1e8;

    AggregatorV3Interface public immutable priceFeed;
    IERC20 public immutable weth;
    IERC20 public immutable usdc;

    uint256 public totalCollateral;
    uint256 public totalDebt;

    mapping(address => uint256) public collateral;
    mapping(address => uint256) public debt;

    bool private _entered;

    error InvalidAmount();
    error InvalidAddress();
    error HealthFactorTooLow();
    error HealthFactorAboveThreshold();
    error BorrowAmountExceedsLimit();
    error WithdrawalUnsafe();
    error RepayAmountTooLarge();
    error LiquidationNotAllowed();
    error LiquidationAmountTooLarge();
    error OracleStale();
    error PriceIsZero();
    error InsufficientCollateral();
    error ReentrancyGuard();

    event Deposit(address indexed user, uint256 amount);
    event Withdraw(address indexed user, uint256 amount);
    event Borrow(address indexed user, uint256 amount);
    event Repay(address indexed user, uint256 amount);
    event Liquidate(
        address indexed liquidator,
        address indexed borrower,
        uint256 repayAmount,
        uint256 collateralSeized
    );

    constructor(IERC20 weth_, IERC20 usdc_, AggregatorV3Interface priceFeed_) {
        if (address(weth_) == address(0)) revert InvalidAddress();
        if (address(usdc_) == address(0)) revert InvalidAddress();
        if (address(priceFeed_) == address(0)) revert InvalidAddress();
        if (address(weth_) == address(usdc_)) revert InvalidAddress();

        weth = weth_;
        usdc = usdc_;
        priceFeed = priceFeed_;
    }

    modifier nonReentrant() {
        if (_entered) revert ReentrancyGuard();
        _entered = true;
        _;
        _entered = false;
    }

    function deposit(uint256 amount) external nonReentrant {
        if (amount == 0) revert InvalidAmount();
        collateral[msg.sender] += amount;
        totalCollateral += amount;

        if (!weth.transferFrom(msg.sender, address(this), amount))
            revert InsufficientCollateral();
        emit Deposit(msg.sender, amount);
    }

    function withdraw(uint256 amount) external nonReentrant {
        if (amount == 0) revert InvalidAmount();
        uint256 userCollateral = collateral[msg.sender];
        if (amount > userCollateral) revert InsufficientCollateral();

        uint256 newCollateral = userCollateral - amount;
        uint256 userDebt = debt[msg.sender];
        if (userDebt > 0) {
            uint256 healthFactor = _calculateHealthFactor(
                newCollateral,
                userDebt,
                _getLatestPrice()
            );
            if (healthFactor < HEALTH_FACTOR_PRECISION)
                revert WithdrawalUnsafe();
        }

        collateral[msg.sender] = newCollateral;
        totalCollateral -= amount;
        if (!weth.transfer(msg.sender, amount)) revert InsufficientCollateral();
        emit Withdraw(msg.sender, amount);
    }

    function borrow(uint256 amount) external nonReentrant {
        if (amount == 0) revert InvalidAmount();
        uint256 userDebt = debt[msg.sender];
        uint256 newDebt = userDebt + amount;
        uint256 currentCollateral = collateral[msg.sender];
        if (currentCollateral == 0) revert BorrowAmountExceedsLimit();

        uint256 healthFactor = _calculateHealthFactor(
            currentCollateral,
            newDebt,
            _getLatestPrice()
        );
        if (healthFactor < HEALTH_FACTOR_PRECISION)
            revert BorrowAmountExceedsLimit();

        debt[msg.sender] = newDebt;
        totalDebt += amount;

        if (!usdc.transfer(msg.sender, amount)) revert InsufficientCollateral();
        emit Borrow(msg.sender, amount);
    }

    function repay(uint256 amount) external nonReentrant {
        if (amount == 0) revert InvalidAmount();
        uint256 userDebt = debt[msg.sender];
        if (userDebt == 0) revert HealthFactorAboveThreshold();

        uint256 payment = amount;
        if (amount > userDebt) {
            payment = userDebt;
        }

        if (!usdc.transferFrom(msg.sender, address(this), amount))
            revert RepayAmountTooLarge();
        if (amount > payment) {
            uint256 refund = amount - payment;
            if (!usdc.transfer(msg.sender, refund))
                revert InsufficientCollateral();
        }

        debt[msg.sender] = userDebt - payment;
        totalDebt -= payment;
        emit Repay(msg.sender, payment);
    }

    function liquidate(
        address borrower,
        uint256 repayAmount
    ) external nonReentrant {
        if (repayAmount == 0) revert InvalidAmount();
        uint256 borrowerDebt = debt[borrower];
        if (borrowerDebt == 0) revert LiquidationNotAllowed();

        uint256 price = _getLatestPrice();
        uint256 healthFactor = _calculateHealthFactor(
            collateral[borrower],
            borrowerDebt,
            price
        );
        if (healthFactor >= HEALTH_FACTOR_PRECISION)
            revert LiquidationNotAllowed();

        uint256 maxRepayByCloseFactor = (borrowerDebt * CLOSE_FACTOR_BPS) /
            10000;
        uint256 maxRepayByCollateral = _maxRepayByCollateral(
            collateral[borrower],
            price
        );
        uint256 maxAllowed = borrowerDebt;
        if (maxRepayByCloseFactor < maxAllowed)
            maxAllowed = maxRepayByCloseFactor;
        if (maxRepayByCollateral < maxAllowed)
            maxAllowed = maxRepayByCollateral;

        if (repayAmount > maxAllowed) revert LiquidationAmountTooLarge();

        uint256 collateralToSeize = _seizedCollateralForRepay(
            repayAmount,
            price
        );
        uint256 borrowerCollateral = collateral[borrower];
        if (collateralToSeize > borrowerCollateral)
            collateralToSeize = borrowerCollateral;

        if (!usdc.transferFrom(msg.sender, address(this), repayAmount))
            revert RepayAmountTooLarge();

        debt[borrower] = borrowerDebt - repayAmount;
        totalDebt -= repayAmount;
        collateral[borrower] = borrowerCollateral - collateralToSeize;
        totalCollateral -= collateralToSeize;

        if (!weth.transfer(msg.sender, collateralToSeize))
            revert InsufficientCollateral();
        emit Liquidate(msg.sender, borrower, repayAmount, collateralToSeize);
    }

    function getHealthFactor(address user) external view returns (uint256) {
        uint256 userDebt = debt[user];
        if (userDebt == 0) return type(uint256).max;
        return
            _calculateHealthFactor(
                collateral[user],
                userDebt,
                _getLatestPrice()
            );
    }

    function getCollateralValueUSD18(
        address user
    ) external view returns (uint256) {
        return _collateralValueUSD18(collateral[user], _getLatestPrice());
    }

    function getBorrowedValueUSD18(
        address user
    ) external view returns (uint256) {
        return _borrowedValueUSD18(debt[user]);
    }

    function totalCollateralFor(
        address[] calldata users
    ) external view returns (uint256 sum) {
        for (uint256 i = 0; i < users.length; i++) {
            sum += collateral[users[i]];
        }
    }

    function totalDebtFor(
        address[] calldata users
    ) external view returns (uint256 sum) {
        for (uint256 i = 0; i < users.length; i++) {
            sum += debt[users[i]];
        }
    }

    function _getLatestPrice() internal view returns (uint256) {
        (, int256 answer, , uint256 updatedAt, ) = priceFeed.latestRoundData();
        if (answer <= 0) revert PriceIsZero();
        if (
            updatedAt == 0 ||
            updatedAt + PRICE_FEED_STALENESS_SECONDS < block.timestamp
        ) revert OracleStale();
        return uint256(answer);
    }

    function _calculateHealthFactor(
        uint256 collateralAmount,
        uint256 debtAmount,
        uint256 price
    ) internal pure returns (uint256) {
        if (debtAmount == 0) return type(uint256).max;
        uint256 collateralUSD18 = _collateralValueUSD18(
            collateralAmount,
            price
        );
        uint256 adjustedCollateral = (collateralUSD18 * COLLATERAL_FACTOR_BPS) /
            10000;
        return
            (adjustedCollateral * HEALTH_FACTOR_PRECISION) /
            _borrowedValueUSD18(debtAmount);
    }

    function _collateralValueUSD18(
        uint256 collateralAmount,
        uint256 price
    ) internal pure returns (uint256) {
        return (collateralAmount * price) / PRICE_DECIMALS;
    }

    function _borrowedValueUSD18(
        uint256 debtAmount
    ) internal pure returns (uint256) {
        return (debtAmount * HEALTH_FACTOR_PRECISION) / USDC_DECIMALS;
    }

    function _seizedCollateralForRepay(
        uint256 repayAmount,
        uint256 price
    ) internal pure returns (uint256) {
        uint256 repayUSD18 = _borrowedValueUSD18(repayAmount);
        uint256 targetUSD18 = (repayUSD18 * LIQUIDATION_BONUS_BPS + 9999) /
            10000;
        return _ceilDiv(targetUSD18 * PRICE_DECIMALS, price);
    }

    function _maxRepayByCollateral(
        uint256 collateralAmount,
        uint256 price
    ) internal pure returns (uint256) {
        uint256 collateralUSD18 = _collateralValueUSD18(
            collateralAmount,
            price
        );
        uint256 maxRepayUSD18 = (collateralUSD18 * 10000) /
            LIQUIDATION_BONUS_BPS;
        return (maxRepayUSD18 * USDC_DECIMALS) / HEALTH_FACTOR_PRECISION;
    }

    function _ceilDiv(uint256 a, uint256 b) internal pure returns (uint256) {
        return a == 0 ? 0 : (a - 1) / b + 1;
    }
}

interface IERC20 {
    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) external returns (bool);

    function transfer(address to, uint256 amount) external returns (bool);
}

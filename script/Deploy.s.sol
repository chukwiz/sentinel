// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {OvercollateralizedLendingPool, IERC20} from "../src/OvercollateralizedLendingPool.sol";
import {MockERC20} from "../test/mocks/MockERC20.sol";
import {AggregatorV3Interface} from "../src/interfaces/AggregatorV3Interface.sol";

contract DeployLendingPool is Script {
    address constant SEPOLIA_ETH_USD_FEED = 0x694AA1769357215DE4FAC081bf1f309aDC325306;

    function run() external {
        vm.startBroadcast();

        MockERC20 weth = new MockERC20("Wrapped Ether", "WETH", 18);
        MockERC20 usdc = new MockERC20("USD Coin", "USDC", 6);

        OvercollateralizedLendingPool pool = new OvercollateralizedLendingPool(
            IERC20(address(weth)),
            IERC20(address(usdc)),
            AggregatorV3Interface(SEPOLIA_ETH_USD_FEED)
        );

        usdc.mint(address(pool), 1_000_000 * 1e6);

        vm.stopBroadcast();

        logDeploymentInfo(address(weth), address(usdc), address(pool));
    }

    function logDeploymentInfo(address weth, address usdc, address pool) internal {
        console.log("=== Deployment Complete ===");
        console.log("WETH:", weth);
        console.log("USDC:", usdc);
        console.log("LendingPool:", pool);
        console.log("PriceFeed: 0x694AA1769357215DE4FAC081bf1f309aDC325306");
    }
}

contract Interaction is Script {
    function mint(address token, address to, uint256 amount) external {
        vm.startBroadcast();
        MockERC20(token).mint(to, amount);
        vm.stopBroadcast();
    }
}

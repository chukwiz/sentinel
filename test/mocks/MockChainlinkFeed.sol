// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {AggregatorV3Interface} from "../../src/interfaces/AggregatorV3Interface.sol";

contract MockChainlinkFeed is AggregatorV3Interface {
    uint8 public constant DECIMALS = 8;
    int256 private _answer;
    uint256 private _updatedAt;
    uint80 private _roundId;

    constructor(int256 initialAnswer, uint256 initialUpdatedAt) {
        _setAnswer(initialAnswer, initialUpdatedAt);
    }

    function decimals() external pure override returns (uint8) {
        return DECIMALS;
    }

    function latestRoundData()
        external
        view
        override
        returns (
            uint80 roundId,
            int256 answer,
            uint256 startedAt,
            uint256 updatedAt,
            uint80 answeredInRound
        )
    {
        return (_roundId, _answer, _updatedAt, _updatedAt, _roundId);
    }

    function setAnswer(int256 answer, uint256 updatedAt) external {
        _setAnswer(answer, updatedAt);
    }

    function _setAnswer(int256 answer, uint256 updatedAt) internal {
        _roundId += 1;
        _answer = answer;
        _updatedAt = updatedAt;
    }
}

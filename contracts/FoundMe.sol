// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.30;

import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

contract FoundMe {
    // 喂价合约
    AggregatorV3Interface internal dataFeed;
    // 记录账户和余额
    mapping(address=>uint) public balances;
    // 合约发起人
    address public owner; 
    // 代币合约地址
    address public erc20addr;
    // 是否已经提款
    bool public hasFound;
    // 最小值，收款不得低于10美元（这里单位是美元的10^18分之1）
    uint constant MINIMUM_FOUND = 10 * 10 ** 18;
    // 目标值（这里单位是美元的10^18分之1）
    uint constant TARGET_FOUND = 20 * 10 ** 18;
    // 时间锁
    uint startTime;
    uint lockTime;
    // 构造函数，初始化喂价合约
    constructor(uint _lockTime, address feedAddr) {
        dataFeed = AggregatorV3Interface(
            // 0x694AA1769357215DE4FAC081bf1f309aDC325306
            feedAddr
        );
        owner = msg.sender;
        startTime = block.timestamp;
        lockTime = _lockTime;
    }
    // 收款
    function found() public payable  {
        require(block.timestamp < startTime + lockTime, unicode"众筹已经结束");
        uint answer = uint(getChainlinkDataFeedLatestAnswer());
        require(msg.value * (answer / 10**8) >= MINIMUM_FOUND, unicode"付款金额小于最低金额");
        balances[msg.sender] = msg.value;
    }
    // 提款
    function getFund() public onlyOwner {
        require(block.timestamp >= startTime + lockTime, unicode"众筹还没结束");
        
        uint answer = uint(getChainlinkDataFeedLatestAnswer());
        require(address(this).balance * (answer / 10**8) >= TARGET_FOUND, unicode"还没有达到目标值");
        // 1.使用transfer
        // payable(msg.sender).transfer(address(this).balance);
        // 2.使用send
        // bool succ = payable(msg.sender).send(address(this).balance);
        // if (!succ) revert(unicode"交易失败");
        // 3.使用call
        uint balance = address(this).balance;
        (bool succ, ) = payable(msg.sender).call{value: balance}("");
        if (!succ) revert(unicode"交易失败");
        hasFound = true;
        emit getFoundSuccessEvent(balance);
    }
    // 退款
    function reFound() public {
        uint answer = uint(getChainlinkDataFeedLatestAnswer());
        require(block.timestamp >= startTime + lockTime, unicode"众筹还没结束");
        require(address(this).balance * (answer / 10**8) < TARGET_FOUND, unicode"已经达到目标值");
        require(balances[msg.sender] != 0, unicode"你没有参与");
        (bool succ, ) = payable(msg.sender).call{value: balances[msg.sender]}("");
        if (!succ) revert(unicode"交易失败");
        balances[msg.sender] = 0;
    }
    // 返回当前以太币的市值（这里单位是美元的10^8分之1）,例如：384391680000
    function getChainlinkDataFeedLatestAnswer() public view returns (int) {
        // prettier-ignore
        (
            /* uint80 roundId */,
            int256 answer,
            /*uint256 startedAt*/,
            /*uint256 updatedAt*/,
            /*uint80 answeredInRound*/
        ) = dataFeed.latestRoundData(); 
        return answer;
    }

    function balanceOf(address addr) public view returns (uint) {
        return balances[addr];
    }

    function balanceChange(address addr, uint newValue) public {
        balances[addr] = newValue;
    }
    function setErc20Addr(address addr) public onlyOwner {
        erc20addr = addr;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, unicode"合约发起人才可以提款");
        _;
    }

    event getFoundSuccessEvent(uint);
}
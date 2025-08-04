// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.30;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "./FoundMe.sol";

contract MYToken is ERC20 {
    FoundMe foundMe;
    constructor(address _foundMe) ERC20(unicode"我的代币", "MY") {
        foundMe = FoundMe(_foundMe);
    }

    // 众筹成功后，用户可以通过mapping领取token
    function mint() public {
        require(foundMe.hasFound(), unicode"众筹还没提款");
        uint value = foundMe.balances(msg.sender);
        require(value > 0, unicode"您未参与");
        foundMe.balanceChange(msg.sender, 0);
        _mint(msg.sender, value);
    }

    // 用户可以transfer，这个可以直接用父类的transfer方法

    // 用户兑换token后，烧掉token
    function complete() public {
        require(foundMe.hasFound(), unicode"众筹还没提款");
        uint value = balanceOf(msg.sender);
        require(value > 0, unicode"您未参与");
        _burn(msg.sender, value);
    }

}
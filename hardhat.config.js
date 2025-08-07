require("dotenv").config();
require("@nomicfoundation/hardhat-toolbox");
require("@nomicfoundation/hardhat-verify");
require("./tasks")
require("@nomicfoundation/hardhat-ethers");
require("hardhat-deploy");
require("hardhat-deploy-ethers");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.30",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL,
      accounts: [process.env.PRIVATE_KEY1,process.env.PRIVATE_KEY2],
      chainId: 11155111,
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
  sourcify: {
    enabled: true
  },
  mocha: {
    timeout: 300000
  },
  // gasReporter: {
  //   enabled: false // 直接关闭Gas报告
  // },
  namedAccounts: {
    acc1: {
      default: 0, // 0表示accounts中的第一个账户
    },
    acc2: {
      default: 1, // 1表示accounts中的第二个账户
    },
  },
};

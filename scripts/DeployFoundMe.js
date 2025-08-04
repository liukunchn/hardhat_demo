// 导入ethers包
const { ethers } = require("hardhat")

// 创建main函数
async function main() {
  // 获取合约工厂
  const foundMeFactory = await ethers.getContractFactory("FoundMe");
  // 部署合约
  const foundMe = await foundMeFactory.deploy(300);
  // 等待部署完成
  await foundMe.waitForDeployment();
  console.log("Contract FoundMe deployed to:", foundMe.target);

  // 使用了sepolia网络才去验证和交互
  if (hre.network.config.chainId == 11155111) {
    // 等待5个区块
    console.log("等待 5 个区块确认...");
    await foundMe.deploymentTransaction().wait(5);
    // 验证合约
    await hre.run("verify:verify", {
    address: foundMe.target,
    constructorArguments: [300],
    });

    // 获取账户
    const [acc1, acc2] = await ethers.getSigners();
    // acc1向合约转账
    const tx1 = await foundMe.found({value: ethers.parseEther("0.01")})
    await tx1.wait();
    // 查看合约余额
    const balance1 = await ethers.provider.getBalance(foundMe.target);
    console.log(`合约余额为${balance1}`)
    // acc2向合约转账. 注意使用了connect
    const tx2 = await foundMe.connect(acc2).found({value: ethers.parseEther("0.01")})
    await tx2.wait();
    // 查看合约余额
    const balance2 = await ethers.provider.getBalance(foundMe.target);
    console.log(`合约余额为${balance2}`)
    // 查看合约mapping
    const token1 = await foundMe.balances(acc1.address)
    console.log(`acc1拥有代币${token1}`)
    const token2 = await foundMe.balances(acc2.address)
    console.log(`acc1拥有代币${token2}`)
  }

  
}

// 执行main函数
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
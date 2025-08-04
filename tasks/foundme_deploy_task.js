task("deploy", "部署合约").setAction(async () => {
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
  }
});
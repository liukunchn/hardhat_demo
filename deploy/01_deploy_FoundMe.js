module.exports = async ({getNamedAccounts, deployments}) => {
    const {deploy} = deployments; // 用来部署合约
    const {acc1, acc2} = await getNamedAccounts(); // 获取账户
    // 根据网络决定喂价地址
    let feedAddr;
    if (network.name == "hardhat") {
        const mockV3AggregatorDeployment = await deployments.get("MockV3Aggregator");
        feedAddr = await mockV3AggregatorDeployment.address;
    } else if (network.name == "sepolia") {
      feedAddr = "0x694AA1769357215DE4FAC081bf1f309aDC325306";
    }
    // 部署
    let waitBlock = network.name == "hardhat" ? 0 : 5
    const foundMeDeployment = await deploy('FoundMe', {
      from: acc1, // 部署合约的账户
      args: [180, feedAddr], // 参数
      log: true, // 打印日志
      waitConfirmations: waitBlock, // 等待5个区块
    });

    // 验证
    if (network.name == "sepolia") {
      await hre.run("verify:verify", {
        address: foundMeDeployment.address,
        constructorArguments: [180, feedAddr],
      });
    } else {
      console.log("网络不是sepolia，跳过了验证...")
    }
  };
  module.exports.tags = ['FoundMe', 'all'];
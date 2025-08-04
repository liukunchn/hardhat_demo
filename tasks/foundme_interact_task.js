task("interact", "与合约交互").addParam("addr", "合约地址").setAction(async (taskags, hre) => {
    const foundMeFactory = await ethers.getContractFactory("FoundMe");
    const foundMe = foundMeFactory.attach(taskags.addr);

  // 使用了sepolia网络才去验证和交互
  if (hre.network.config.chainId == 11155111) {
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
});
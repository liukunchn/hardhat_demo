const { expect, assert } = require("chai");
const { ethers, network } = require("hardhat");
const helpers = require("@nomicfoundation/hardhat-network-helpers");

const foundMeFixture = deployments.createFixture(
    async ({deployments, getNamedAccounts, ethers}, options) => {
        await deployments.fixture("all");
        // 这里返回的是账户地址，而getSigners返回的是signer对象，如果要使用地址需要在后面加address
        const {acc1, acc2} = await getNamedAccounts(); 
        // deploy文档中用的是getContract，但是会报错ethers.getContract is not a function
        const foundMeDeployment = await deployments.get("FoundMe");
        const foundMe = await ethers.getContractAt("FoundMe",foundMeDeployment.address );
        console.log("合约地址：", foundMeDeployment.address) //await foundMe.getAddress()
        console.log("acc1地址：", acc1)
        console.log("acc2地址：", acc2)
        return {
            foundMe,
            acc1,
            acc2,
        };
    }
);

network.name != "sepolia"
? describe.skip
: describe("FoundMe contract", function () {
    it("窗口未关闭，调用found，保证达到预期，窗口关闭后，调用getFund，成功", async function () {
        const {foundMe, acc1, acc2} = await foundMeFixture();
        await foundMe
            .connect(await ethers.getSigner(acc2))  // 连接acc2
            .found({value: ethers.parseEther("0.006")});
        // sepolia环境不能再用helpers.time，使用setTimeout真实等待指定时间
        await new Promise(resolve => setTimeout(resolve, 181 * 1000))
        // await foundMe.getFund();只能保证交易发送到链上，不能保证交易已经成功
        let tx = await foundMe.getFund();
        // 所以，加上await tx.wait(); 保证交易成功
        let receipt = await tx.wait();
        await expect(receipt).to.emit(foundMe, "getFoundSuccessEvent").withArgs(ethers.parseEther("0.006"))
    });
});
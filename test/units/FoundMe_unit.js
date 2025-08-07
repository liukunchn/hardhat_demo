const { expect, assert } = require("chai");
const { ethers } = require("hardhat");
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

network.name != "hardhat"
? describe.skip
: describe("FoundMe contract", function () {
    // 1.测试owner
    it("合约的持有人应该是第一个账户", async function () {
        // 获取部署信息
        const {foundMe, acc1, acc2} = await foundMeFixture();
        // 断言
        expect(await foundMe.owner()).to.equal(acc1);
    });
    // 2.测试found函数
    it("窗口关闭后，客户发送的金额大于最小值，交易失败", async function () {
        // 获取部署信息
        const {foundMe, acc1, acc2} = await foundMeFixture();
        // hardhat测试时模拟链上时间流逝
        await helpers.time.increase(200);
        await helpers.mine();
        // 调用fund函数，如果要发送金额，在参数列表最后加{value:xxx}
        let res = foundMe.found({value: ethers.parseEther("0.003")});
        await expect(res).to.be.revertedWith("众筹已经结束");
    });
    it("窗口未关闭，客户发送的金额大于最小值，交易成功", async function () {
        // 获取部署信息
        const {foundMe, acc1, acc2} = await foundMeFixture();
        // 调用fund函数，如果要发送金额，在参数列表最后加{value:xxx}
        await foundMe
            .connect(await ethers.getSigner(acc2))  // 连接acc2
            .found({value: ethers.parseEther("0.003")});
        balance2 = await foundMe.balances(acc2);
        await expect(balance2).to.equal(ethers.parseEther("0.003"));
    });
    it("验证是否保留了上一个ut的状态，发现对链上数据进行了重置", async function () {
        // 获取部署信息
        const {foundMe, acc1, acc2} = await foundMeFixture();
        // 打印balance2 和 balanceWei
        balance2 = await foundMe.balances(acc2);
        console.log("balance2: ", balance2);
        const balanceWei = await ethers.provider.getBalance(await foundMe.getAddress());
        console.log("balanceWei: ", balanceWei)
    });
    // 3.测试getFound
    it("窗口关闭后，众筹的金额达到预期值，getFound成功，触发了事件", async function () {
        // 获取部署信息
        const {foundMe, acc1, acc2} = await foundMeFixture();
        // 调用fund函数，如果要发送金额，在参数列表最后加{value:xxx}
        await foundMe
            .connect(await ethers.getSigner(acc2))  // 连接acc2
            .found({value: ethers.parseEther("0.006")});
        // hardhat测试时模拟链上时间流逝
        await helpers.time.increase(200);
        await helpers.mine();
        // getFound完成，触发事件
        let res = await foundMe.getFund();
        await expect(res).to.emit(foundMe, "getFoundSuccessEvent").withArgs(ethers.parseEther("0.006"))
    });
});
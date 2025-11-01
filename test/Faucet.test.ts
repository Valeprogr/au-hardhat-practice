import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();



describe("Faucet", function () {
    it("test withdraw normail flow", async () => {
        const [deployer, user] = await ethers.getSigners();
        const faucet = await ethers.deployContract("Faucet");
        await faucet.waitForDeployment();

        await deployer.sendTransaction({
            to: await faucet.getAddress(),
            value: ethers.parseEther("1"),
        });

        const amount = ethers.parseEther("0.1");
        await expect(faucet.connect(user).withdraw(amount))
        .to.emit(faucet, "Withdraw")
        .withArgs(await user.getAddress(), amount);
    });
});
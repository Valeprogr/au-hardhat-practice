import { network } from "hardhat";

const { ethers } = await network.connect({
    network: "sepolia",
    chainType: "l1",
});



async function main() {
    // 0.) Get network 
    const net = await ethers.provider.getNetwork();
    console.log(`Network: ${net.name} (chainId ${net.chainId})`);

    // 1.) Prendi la factory del contratto
    const Faucet = await ethers.getContractFactory("Faucet");

    // 2.) Deploy (aggiungi qui eventuali argomenti del costruttore)
    const faucet = await Faucet.deploy();

    // 3.) Attendi il deploy
    await faucet.waitForDeployment();

    // 4.) Stampa l’indirizzo
    const address = await faucet.getAddress();
    const tx = faucet.deploymentTransaction();


    console.log("Faucet deployed to:", address);
    console.log("Deploy tx hash", tx?.hash);



    // 5.) Verify after some blocks ??
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contract with account:", await deployer.getAddress());

    console.log(
        "Balance (wei):",
        (await ethers.provider.getBalance(await deployer.getAddress())).toString()
    );
}

main().catch((err: unknown) => {
    console.error("Error:", err);
    process.exit(1)
})
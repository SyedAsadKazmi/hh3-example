import { task } from "hardhat/config";
import { HardhatRuntimeEnvironment } from "hardhat/types/hre";
import { isAddress } from "viem";
import { verifyContract } from "@nomicfoundation/hardhat-verify/verify";

const deployCounterTask = task(
    "deployCounter",
    "Deploys a simple Counter contract"
)
    .addFlag({
        name: "verifycontract",
        description: "Verify the contract on Etherscan",
    })
    .setAction(
        async () => ({
            default: async (
                { verifycontract = false }: { verifycontract: boolean },
                hre: HardhatRuntimeEnvironment
            ) => {
                const { viem } = await hre.network.connect();
                const publicClient = await viem.getPublicClient();
                console.log(`🧾 Deploying Counter...`);
                const { contract, deploymentTransaction } = await viem.sendDeploymentTransaction("Counter");
                console.log(`📝 Deployment tx hash: ${deploymentTransaction.hash}`);
                await publicClient.waitForTransactionReceipt({ hash: deploymentTransaction.hash, confirmations: 3 });
                console.log(`✅ Counter deployed at: ${contract.address}`);

                // ✅ Verify contract if requested
                if (verifycontract) {
                    console.log("Verifying contract...");

                    try {
                        const isVerified = await verifyContract(
                            {
                                address: contract.address
                            },
                            hre,
                        );

                        if (isVerified) {
                            console.log("✅ Counter contract verified successfully");
                        } else {
                            console.log("Counter contract verification failed");
                        }
                    } catch (error: any) {
                        if (error.message?.includes("Already Verified")) {
                            console.log("Counter contract already verified");
                        } else {
                            console.log(`Verification failed: ${error.message}`);
                        }
                    }
                } else {
                    console.log("✅ Counter contract deployed successfully (no verification)");
                }
            },
        })).build();

const incCounterTask = task(
    "incCounter",
    "Calls inc() on deployed Counter"
).addPositionalArgument({
    name: "address",
    description: "The address of the deployed Counter",
}).setAction(
    async () => ({
        default: async (
            { address }: { address: string },
            hre: HardhatRuntimeEnvironment
        ) => {
            const { viem } = await hre.network.connect();

            if (!isAddress(address))
                throw new Error(`Invalid address: ${address}`);
            const publicClient = await viem.getPublicClient();

            const counter = await viem.getContractAt("Counter", address);

            console.log(`🧾 Calling inc() on Counter at ${address}...`);
            const txHash = await counter.write.inc();
            await publicClient.waitForTransactionReceipt({ hash: txHash });

            const value = await counter.read.x();
            console.log(`✅ Counter incremented, x = ${value}`);
        },
    })
).build();

console.log("✅ Counter tasks loaded.");


export const tasks = [  deployCounterTask, incCounterTask ];
# Steps to Redproduce the [Verification Issue](https://github.com/NomicFoundation/hardhat/pull/7577)

1. Clone the repository: `git clone https://github.com/SyedAsadKazmi/hh3-example.git`

2. Navigate to the project directory: `cd hh3-example`

3. Install dependencies: `npm install`

4. Disable the verification for Blockscout and Sourcify in `hardhat.config.ts`

    - Why disable the Blockscout verification?

        To isolate the issue specifically to Etherscan verification, otherwise it would proceed with blockscout verification if Etherscan fails, and verifies the contract successfully in the second attempt using full solc input.

    - Why disable the Sourcify verification?

        If Blockscout verification is disabled, but Sourcify is enabled, then it would proceed with Sourcify verification if Etherscan fails, and verifies the contract successfully in the second attempt using full solc input. And, this would even lead to the "Contract Already Verified" scenario on Etherscan in the subsequent attempts, as the Etherscan might be able to fetch the verification data from Sourcify.

5. Set the `SEPOLIA_RPC_URL`, `SEPOLIA_PRIVATE_KEY` and `ETHERSCAN_API_KEY` in the `.env` file.

6. Compile the contract: 

    ```bash
    pnpm hardhat compile
    ```

7. Run the deployment task with `verifycontract` flag:

    ```bash
    pnpm hardhat deployCounter --network sepolia --verifycontract                 
    ```

8. Observe that the contract deployment is successful, but the verification fails with an error similar to:

    ```bash
    ✅ Counter tasks loaded.
    [dotenv@17.2.3] injecting env (2) from .env -- tip: ⚙️  enable debug logging with { debug: true }
    🧾 Deploying Counter...
    📝 Deployment tx hash: 0xde163fade162de852757d2266e61e2964613f2094c465fb2a8ed199cf1782f39
    ✅ Counter deployed at: 0x75F7fa12586132DcfEC71a30c10cAE3C0A0427E9
    Verifying contract...

    📤 Submitted source code for verification on Etherscan:

    contracts/Counter.sol:Counter
    Address: 0x75F7fa12586132DcfEC71a30c10cAE3C0A0427E9

    ⏳ Waiting for verification result...

    Verification failed: HHE80024: The contract verification status polling encountered an error: "Fail - Unable to verify. Compiled contract deployment bytecode does NOT match the transaction deployment bytecode.". Verification may still succeed.
    ```

> **NOTE:** If it shows "Contract Already Verified" error instead, then try again after making a small change in the contract code, compile it again, and redeploy it.

9. Try to run the verify task separately:

    ```bash
    pnpm hardhat verifyContract --network sepolia --address ADDRESS
    ```

10. Observe that the verification fails again with the same error:

    ```bash
    ✅ Counter tasks loaded.
    [dotenv@17.2.3] injecting env (2) from .env -- tip: 🔐 encrypt with Dotenvx: https://dotenvx.com

    === Etherscan ===

    📤 Submitted source code for verification on Etherscan:

    contracts/Counter.sol:Counter
    Address: 0x75F7fa12586132DcfEC71a30c10cAE3C0A0427E9

    ⏳ Waiting for verification result...

    HHE80024: The contract verification status polling encountered an error: "Fail - Unable to verify. Compiled contract deployment bytecode does NOT match the transaction deployment bytecode.". Verification may still succeed.
    ```
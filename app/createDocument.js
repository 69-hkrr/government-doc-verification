// createDocument.js
import { Gateway, Wallets } from "fabric-network";
import fs from "fs";
import path from "path";

async function main() {
  try {
    const docID = "DOC_CLI_1";
    const owner = "Hamza";
    const docType = "CNIC";
    const status = "pending";
    const ipfsCid = "TEST_CID_123"; // temp value

    console.log("👉 Submitting createDocument transaction with:");
    console.log({ docID, owner, docType, status, ipfsCid });

    const ccpPath = path.resolve("config", "org1Connection.json");
    const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));

    const wallet = await Wallets.newFileSystemWallet("wallet");

    const identity = await wallet.get("org1admin");
    if (!identity) {
      throw new Error("❌ org1admin identity missing in wallet");
    }

    const gateway = new Gateway();
    await gateway.connect(ccp, {
      wallet,
      identity: "org1admin",
      // if discovery gives "access denied", temporarily set enabled: false
      discovery: { enabled: true, asLocalhost: true },
    });

    const network = await gateway.getNetwork("govchannel");
    const contract = network.getContract("government");

    const result = await contract.submitTransaction(
      "createDocument",
      docID,
      owner,
      docType,
      status,
      ipfsCid
    );

    console.log("✅ Transaction successful:", result.toString());

    gateway.disconnect();
  } catch (err) {
    console.error("❌ Error in createDocument.js:", err);
  }
}

main();


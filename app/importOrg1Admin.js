// app/importOrg1Admin.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Wallets } from "fabric-network";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  try {
    // ✅ Wallet folder: /home/hamza/fabric-projects/government-doc-verification/wallet
    const walletPath = path.resolve(__dirname, "..", "wallet");
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    console.log("📁 Using wallet path:", walletPath);

    const identityLabel = "org1Admin";

    // If already exists, just log and exit
    const existing = await wallet.get(identityLabel);
    if (existing) {
      console.log(`ℹ️ Identity "${identityLabel}" already exists in wallet.`);
      return;
    }

    // ✅ Paths to Org1 admin cert and key from fabric-samples test-network
    const cryptoBase =
      "/home/hamza/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp";

    const certPath = path.join(cryptoBase, "signcerts", "cert.pem");
    const keyDir = path.join(cryptoBase, "keystore");

    if (!fs.existsSync(certPath)) {
      throw new Error(`Admin cert not found at ${certPath}`);
    }
    if (!fs.existsSync(keyDir)) {
      throw new Error(`Key directory not found at ${keyDir}`);
    }

    const keyFiles = fs.readdirSync(keyDir);
    if (keyFiles.length === 0) {
      throw new Error(`No private key files found in ${keyDir}`);
    }

    const keyPath = path.join(keyDir, keyFiles[0]);

    console.log("🔐 Using cert:", certPath);
    console.log("🔑 Using key:", keyPath);

    const cert = fs.readFileSync(certPath).toString();
    const key = fs.readFileSync(keyPath).toString();

    const identity = {
      credentials: {
        certificate: cert,
        privateKey: key,
      },
      mspId: "Org1MSP",
      type: "X.509",
    };

    await wallet.put(identityLabel, identity);
    console.log(`✅ Imported identity "${identityLabel}" into wallet.`);
  } catch (err) {
    console.error("❌ Failed to import org1Admin:", err);
    process.exit(1);
  }
}

main();


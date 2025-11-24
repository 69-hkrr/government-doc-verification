import pkg from "fabric-network";
const { Wallets } = pkg;

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  try {
    // 1) Load Org1 connection profile (just for structure; not strictly required here)
    const ccpPath = path.resolve(__dirname, "config", "org1Connection.json");
    const ccpJSON = fs.readFileSync(ccpPath, "utf8");
    JSON.parse(ccpJSON); // sanity check

    // 2) Wallet (same folder as app)
    const walletPath = path.join(__dirname, "wallet");
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // 3) Check if admin already exists
    const existing = await wallet.get("org1admin");
    if (existing) {
      console.log('✔ Org1 admin identity "org1admin" already exists in wallet');
      return;
    }

    // 4) Load cert + key from *current* MSP
    const credPath =
      "/home/hamza/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp";

    const certPath = path.join(credPath, "signcerts", "cert.pem");
    const cert = fs.readFileSync(certPath).toString();

    const keyDir = path.join(credPath, "keystore");
    const keyFiles = fs.readdirSync(keyDir);
    if (!keyFiles || keyFiles.length === 0) {
      throw new Error(`No key files found in ${keyDir}`);
    }
    const keyPath = path.join(keyDir, keyFiles[0]);
    const privateKey = fs.readFileSync(keyPath).toString();

    const identityData = {
      credentials: { certificate: cert, privateKey },
      mspId: "Org1MSP",
      type: "X.509"
    };

    await wallet.put("org1admin", identityData);

    console.log("✔ Org1 admin identity imported successfully");
  } catch (error) {
    console.error("❌ FAILED to import Org1 admin:", error);
  }
}

main();


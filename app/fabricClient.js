import path from "path";
import fs from "fs";
import { Gateway, Wallets } from "fabric-network";

const channelName = "govchannel";
const chaincodeName = "government";

// ESM replacement for __dirname
const __dirname = path.resolve();

export async function getContract() {
  // 1) Load connection profile (same as your scripts)
  const ccpPath = path.resolve(__dirname, "config", "org1Connection.json");
  if (!fs.existsSync(ccpPath)) {
    throw new Error(`Connection profile not found at ${ccpPath}`);
  }
  const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));

  // 2) Wallet (same as createDocument.js / readDocument.js)
  const walletPath = path.join(__dirname, "wallet");
  const wallet = await Wallets.newFileSystemWallet(walletPath);

  const identity = await wallet.get("org1admin");
  if (!identity) {
    throw new Error(
      'Org1 admin identity "org1admin" not found in wallet. Run importOrg1Admin.js first.'
    );
  }

  // 3) Connect gateway with discovery enabled & localhost
  const gateway = new Gateway();
  await gateway.connect(ccp, {
    wallet,
    identity: "org1admin",
    discovery: { enabled: true, asLocalhost: true },
  });

  // 4) Get contract
  const network = await gateway.getNetwork(channelName);
  const contract = network.getContract(chaincodeName);

  return { gateway, contract };
}


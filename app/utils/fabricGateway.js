// app/utils/fabricGateway.js
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { Gateway, Wallets } from "fabric-network";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, "../..");

const ccpPath = path.resolve(projectRoot, "gateway", "connection-org1.json");
const walletPath = path.resolve(projectRoot, "wallet");
const IDENTITY_LABEL = "org1Admin";

export async function getGateway() {
  if (!fs.existsSync(ccpPath)) {
    throw new Error(`Connection profile not found at ${ccpPath}`);
  }

  const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));
  const wallet = await Wallets.newFileSystemWallet(walletPath);

  const identity = await wallet.get(IDENTITY_LABEL);
  if (!identity) {
    throw new Error(
      `Identity "${IDENTITY_LABEL}" not found in wallet at ${walletPath}`
    );
  }

  const gateway = new Gateway();
  await gateway.connect(ccp, {
    wallet,
    identity: IDENTITY_LABEL,
    discovery: { enabled: true, asLocalhost: true },
  });

  return gateway;
}


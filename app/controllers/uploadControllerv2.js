import fs from "fs";
import crypto from "crypto";
import { Gateway, Wallets } from "fabric-network";
import path from "path";
import { fileURLToPath } from "url";

// ⬇️ NEW: use your helper
import { uploadFileToPinata } from "../pinataClient.js";

export async function uploadDocument(req, res) {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    // 1) Read file & compute SHA256
    const fileBuffer = fs.readFileSync(file.path);
    const hash = crypto.createHash("sha256").update(fileBuffer).digest("hex");

    // 2) Upload file to Pinata using your helper
    const cidString = await uploadFileToPinata(file.path, file.originalname);
    console.log("✅ File pinned to Pinata, CID:", cidString);

    // 3) Connect to Fabric (Org1 admin)
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const walletPath = path.resolve(__dirname, "../wallet");
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    const identity = await wallet.get("org1admin");
    if (!identity) {
      throw new Error('Org1 admin identity "org1admin" not found in wallet');
    }

    const connectionProfilePath = path.resolve(
      __dirname,
      "../../gateway/org1Connection.json"
    );
    const connectionProfile = JSON.parse(
      fs.readFileSync(connectionProfilePath, "utf8")
    );

    const gateway = new Gateway();
    await gateway.connect(connectionProfile, {
      wallet,
      identity: "org1admin",
      discovery: { enabled: true, asLocalhost: true },
    });

    const network = await gateway.getNetwork("govchannel");
    const contract = network.getContract("government");

    const docID = req.body.docID;
    const owner = req.body.owner;
    const docType = req.body.docType;
    const uploadedByOrg = req.body.uploadedByOrg || "NADRA";
    const timestampISO = new Date().toISOString();

    if (!docID || !owner || !docType) {
      throw new Error("docID, owner, and docType are required in form-data");
    }

    const resultBuf = await contract.submitTransaction(
      "createDocument",
      docID,
      owner,
      docType,
      "pending",
      cidString,
      hash,
      file.mimetype,
      uploadedByOrg,
      timestampISO
    );

    await gateway.disconnect();

    const chainResult = JSON.parse(resultBuf.toString());

    // Use your dedicated Pinata gateway
    const gatewayBase = "https://crimson-dear-ape-921.mypinata.cloud/ipfs";

    return res.json({
      success: true,
      document: chainResult,
      ipfsCid: cidString,
      ipfsGatewayUrl: `${gatewayBase}/${cidString}`,
      uploadedByOrg,
    });
  } catch (err) {
    console.error("❌ Upload error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
}


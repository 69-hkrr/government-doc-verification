// controllers/uploadController.js
import fs from "fs";
import crypto from "crypto";
import { Gateway, Wallets } from "fabric-network";
import path from "path";
import { fileURLToPath } from "url";

import { uploadFileToPinata } from "../pinataClient.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const walletPath = path.resolve(__dirname, "../wallet");
const connectionProfilePath = path.resolve(
  __dirname,
  "../config/org1Connection.json" // make sure this file exists
);

export async function uploadDocument(req, res) {
  let gateway;

  try {
    const file = req.file;
    if (!file) {
      return res
        .status(400)
        .json({ success: false, error: "No file uploaded" });
    }

    // 1) Read file & compute SHA256 (integrity)
    const fileBuffer = fs.readFileSync(file.path);
    const hash = crypto.createHash("sha256").update(fileBuffer).digest("hex");

    // 2) Upload file to Pinata
    const pinataResult = await uploadFileToPinata(file.path, file.originalname);
    console.log("✅ File pinned to Pinata:", pinataResult);

    const cid = pinataResult.cid;
    const ipfsGatewayUrl = pinataResult.gatewayUrl;

    // 3) Connect to Fabric (Org1 admin)
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    const identity = await wallet.get("org1admin");
    if (!identity) {
      throw new Error('Org1 admin identity "org1admin" not found in wallet');
    }

    const connectionProfile = JSON.parse(
      fs.readFileSync(connectionProfilePath, "utf8")
    );

    gateway = new Gateway();
    await gateway.connect(connectionProfile, {
      wallet,
      identity: "org1admin",
      // ✅ use discovery so SDK can plan endorsements
      discovery: { enabled: true, asLocalhost: true },
    });

    const network = await gateway.getNetwork("govchannel");
    const contract = network.getContract("govcontract");

    const { docID, owner, docType } = req.body;
    const uploadedByOrg = req.body.uploadedByOrg || "NADRA";

    if (!docID || !owner || !docType) {
      throw new Error("docID, owner, and docType are required in form-data");
    }

    // 4) Submit transaction with explicit endorsing orgs
    // Chaincode: createDocument(ctx, docID, owner, docType, status, ipfsCid)
    const tx = contract.createTransaction("createDocument");

    // 🔐 Match endorsement policy: both Org1MSP and Org2MSP
    tx.setEndorsingOrganizations("Org1MSP", "Org2MSP");

    const resultBuf = await tx.submit(
      docID,
      owner,
      docType,
      "pending", // status
      cid        // ipfsCid
    );

    const chainResult = JSON.parse(resultBuf.toString());

    // 5) Clean up temp file
    try {
      fs.unlinkSync(file.path);
    } catch (cleanupErr) {
      console.warn("⚠️ Temp file delete failed:", cleanupErr.message);
    }

    console.log("📦 Responding with gateway URL:", ipfsGatewayUrl);

    return res.json({
      success: true,
      document: chainResult,
      ipfsCid: cid,
      ipfsGatewayUrl,
      uploadedByOrg,
      hash,
    });
  } catch (err) {
    console.error("❌ Upload error:", err);
    return res.status(500).json({ success: false, error: err.message });
  } finally {
    if (gateway) {
      try {
        await gateway.disconnect();
      } catch (gwErr) {
        console.warn("⚠️ Error disconnecting Fabric gateway:", gwErr.message);
      }
    }
  }
}

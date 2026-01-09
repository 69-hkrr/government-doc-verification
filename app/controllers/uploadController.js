import fs from "fs";
import crypto from "crypto";
import { pinToPinata } from "../utils/pinata.js";
import { getGateway } from "../utils/fabricGateway.js";
import { generateDocId } from "../utils/helpers.js";

// ---------------------------
// UPLOAD + REGISTER DOCUMENT
// ---------------------------

export const uploadDocument = async (req, res) => {
  try {
    const { fullName, documentType } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Read file buffer (multer memory OR disk storage)
    const fileBuffer = file.buffer || fs.readFileSync(file.path);

    // 1) Upload to Pinata
    const { cid, gatewayUrl } = await pinToPinata(file);

    console.log("✅ File pinned:", {
      cid,
      gatewayUrl,
    });

    // 2) Generate unique Document ID
    const docId = generateDocId();

    // 3) SHA256 hash of file
    const fileHash = crypto.createHash("sha256").update(fileBuffer).digest("hex");

    // 4) Additional metadata
    const status = "pending";
    const fileType = file.mimetype || "application/octet-stream";
    const uploadedByOrg = "CITIZEN_PORTAL";
    const timestampISO = new Date().toISOString();

    // 5) Connect to Fabric
    const gateway = await getGateway();
    const network = await gateway.getNetwork("mychannel");
    const contract = network.getContract("govcontract");

    // 6) Submit transaction (ALL 9 ARGS) & capture txId for UI
    const tx = contract.createTransaction("createDocument");
    const txId = tx.getTransactionId();
    const resultBuffer = await tx.submit(
      docId,
      fullName,
      documentType,
      status,
      cid,
      fileHash,
      fileType,
      uploadedByOrg,
      timestampISO
    );

    const resultJson = JSON.parse(resultBuffer.toString());

    await gateway.disconnect();

    return res.status(200).json({
      success: true,
      message: "Document uploaded & registered",
      docId,
      ipfsCid: cid,
      ipfsGatewayUrl: gatewayUrl,
      blockchainRecord: resultJson,
      txId,
    });

  } catch (err) {
    console.error("❌ Upload error:", err);
    return res.status(500).json({ error: err.message || "Upload failed" });
  }
};

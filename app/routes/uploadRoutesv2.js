import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { create as createIpfsClient } from "ipfs-http-client";
import { getContract } from "../fabricClient.js";

const router = express.Router();

// Ensure uploads folder exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer config for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// IPFS client (your local node)
const ipfs = createIpfsClient({ url: "http://127.0.0.1:5001/api/v0" });

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const { docID, owner, docType, uploadedByOrg } = req.body;
    const file = req.file;

    if (!docID || !owner || !docType || !uploadedByOrg || !file) {
      return res.status(400).json({
        success: false,
        error:
          "Missing required fields (docID, owner, docType, uploadedByOrg, file)",
      });
    }

    // 1) Upload file to IPFS
    const filePath = file.path;
    const fileData = fs.readFileSync(filePath);
    const fileName = file.originalname;

    const ipfsResult = await ipfs.add({
      path: fileName,
      content: fileData,
    });

    const cid = ipfsResult.cid.toString();

    // 2) Call Fabric chaincode createDocument(docID, owner, docType, status, ipfsCid)
    const { gateway, contract } = await getContract();

    const resultBuffer = await contract.submitTransaction(
      "createDocument",
      docID,
      owner,
      docType,
      "pending",
      cid
    );

    const document = JSON.parse(resultBuffer.toString());

    await gateway.disconnect();

    // 3) Return response
    return res.json({
      success: true,
      document,
      ipfsCid: cid,
      ipfsGatewayUrl: `https://ipfs.io/ipfs/${cid}`,
      uploadedByOrg,
    });
  } catch (err) {
    console.error("❌ /api/upload error:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Unknown error",
    });
  }
});

export default router;


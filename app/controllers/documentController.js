// controllers/documentController.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Gateway, Wallets } from "fabric-network";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const walletPath = path.resolve(__dirname, "../wallet");
const connectionProfilePath = path.resolve(
  __dirname,
  "../config/org1Connection.json" // same as uploadController
);

/**
 * Internal helper to get connected Fabric contract (govcontract on mychannel)
 */
async function getContract() {
  const wallet = await Wallets.newFileSystemWallet(walletPath);
  const identity = await wallet.get("org1admin");
  if (!identity) {
    throw new Error('Org1 admin identity "org1admin" not found in wallet');
  }

  const connectionProfile = JSON.parse(
    fs.readFileSync(connectionProfilePath, "utf8")
  );

  const gateway = new Gateway();
  await gateway.connect(connectionProfile, {
    wallet,
    identity: "org1admin",
    discovery: { enabled: true, asLocalhost: true },
  });

  const network = await gateway.getNetwork("mychannel");
  const contract = network.getContract("govcontract");

  return { gateway, contract };
}

/**
 * GET /api/documents
 * Returns every stored document plus aggregate counts per status.
 */
export async function listDocuments(req, res) {
  let gateway;
  try {
    const ctx = await getContract();
    gateway = ctx.gateway;
    const contract = ctx.contract;

    const resultBuf = await contract.evaluateTransaction("getAllDocuments");
    const rawPayload = resultBuf?.toString() || "[]";

    let parsed;
    try {
      parsed = JSON.parse(rawPayload);
    } catch {
      parsed = [];
    }

    const documents = Array.isArray(parsed) ? parsed : [parsed].filter(Boolean);
    const stats = documents.reduce((acc, doc) => {
      const status = (doc?.status || "UNKNOWN").toUpperCase();
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    await gateway.disconnect();

    return res.json({
      success: true,
      documents,
      stats,
      count: documents.length,
    });
  } catch (err) {
    console.error("❌ listDocuments error:", err);
    if (gateway) {
      try {
        await gateway.disconnect();
      } catch {}
    }
    return res
      .status(500)
      .json({ success: false, error: err.message || "Internal error" });
  }
}

/**
 * GET /api/documents/:docId
 * Used by verifier (e.g. police) to fetch a document by docId
 */
export async function readDocument(req, res) {
  const { docId } = req.params;

  if (!docId) {
    return res
      .status(400)
      .json({ success: false, error: "docId parameter is required" });
  }

  let gateway;
  try {
    const ctx = await getContract();
    gateway = ctx.gateway;
    const contract = ctx.contract;

    // ⚠️ Make sure your chaincode function is named "readDocument"
    // e.g. async readDocument(ctx, docID) { ... }
    const resultBuf = await contract.evaluateTransaction("readDocument", docId);

    await gateway.disconnect();

    if (!resultBuf || resultBuf.length === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Document not found" });
    }

    let document;
    const resultStr = resultBuf.toString();
    try {
      document = JSON.parse(resultStr);
    } catch (parseErr) {
      // If chaincode returns plain string, we still return it
      document = { raw: resultStr };
    }

    return res.json({
      success: true,
      document,
    });
  } catch (err) {
    console.error("❌ readDocument error:", err);
    if (gateway) {
      try {
        await gateway.disconnect();
      } catch {}
    }
    return res
      .status(500)
      .json({ success: false, error: err.message || "Internal error" });
  }
}

/**
 * PATCH /api/documents/:docId/status
 * Body: { "status": "APPROVED" | "REJECTED" | "PENDING" }
 * Used by govt/admin panel to change verification status.
 */
export async function updateDocumentStatus(req, res) {
  const { docId } = req.params;
  const { status } = req.body;

  if (!docId || !status) {
    return res.status(400).json({
      success: false,
      error: "docId (param) and status (body) are required",
    });
  }

  const allowedStatuses = ["PENDING", "APPROVED", "REJECTED"];
  const statusUpper = status.toUpperCase();

  if (!allowedStatuses.includes(statusUpper)) {
    return res.status(400).json({
      success: false,
      error: `Status must be one of: ${allowedStatuses.join(", ")}`,
    });
  }

  let gateway;
  try {
    const ctx = await getContract();
    gateway = ctx.gateway;
    const contract = ctx.contract;

    // ⚠️ Make sure your chaincode function is named "updateDocumentStatus"
    // e.g. async updateDocumentStatus(ctx, docID, status) { ... }
    const tx = contract.createTransaction("updateDocumentStatus");

    // Follow same endorsement style as createDocument
    tx.setEndorsingOrganizations("Org1MSP", "Org2MSP");

    const resultBuf = await tx.submit(docId, statusUpper);

    await gateway.disconnect();

    let txResult;
    const resultStr = resultBuf.toString();
    try {
      txResult = JSON.parse(resultStr);
    } catch {
      txResult = { raw: resultStr };
    }

    return res.json({
      success: true,
      message: "Document status updated successfully",
      docId,
      status: statusUpper,
      transaction: txResult,
    });
  } catch (err) {
    console.error("❌ updateDocumentStatus error:", err);
    if (gateway) {
      try {
        await gateway.disconnect();
      } catch {}
    }
    return res
      .status(500)
      .json({ success: false, error: err.message || "Internal error" });
  }
}


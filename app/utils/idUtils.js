// app/utils/idUtils.js
import crypto from "crypto";

/**
 * Generate a privacy-preserving document ID.
 * It is derived from CID + timestamp but does NOT expose CNIC etc.
 */
export function generateDocId(cid) {
  const hash = crypto
    .createHash("sha256")
    .update(cid + Date.now().toString())
    .digest("hex")
    .slice(0, 10) // short but unique enough in your context
    .toUpperCase();

  return `DOC-${hash}`; // e.g. DOC-3AF92B1C8D
}


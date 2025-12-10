// routes/documentRoutes.js
import express from "express";
import {
  listDocuments,
  readDocument,
  updateDocumentStatus,
} from "../controllers/documentController.js";
import { uploadDocument } from "../controllers/uploadController.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

/**
 * GET /api/documents
 * Used by dashboard/admin to list every stored document.
 */
router.get("/", listDocuments);

/**
 * POST /api/documents
 * Citizen uploads a document file + metadata to mint new record.
 */
router.post("/", upload.single("file"), uploadDocument);

/**
 * GET /api/documents/:docId
 * Used by police/verifier to fetch document details by docId.
 */
router.get("/:docId", readDocument);

/**
 * PATCH /api/documents/:docId/status
 * Used by govt/admin to update the verification status
 * Body: { "status": "APPROVED" | "REJECTED" | "PENDING" }
 */
router.patch("/:docId/status", updateDocumentStatus);

export default router;

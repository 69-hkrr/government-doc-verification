// routes/documentRoutes.js
import express from "express";
import {
  readDocument,
  updateDocumentStatus,
} from "../controllers/documentController.js";

const router = express.Router();

/**
 * GET /api/documents/:docId
 * Used by police/verifier to fetch document details by docId
 */
router.get("/:docId", readDocument);

/**
 * PATCH /api/documents/:docId/status
 * Used by govt/admin to update the verification status
 * Body: { "status": "APPROVED" | "REJECTED" | "PENDING" }
 */
router.patch("/:docId/status", updateDocumentStatus);

export default router;

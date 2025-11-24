// routes/uploadRoutes.js
import express from "express";
import { upload } from "../middleware/upload.js";
import { uploadDocument } from "../controllers/uploadController.js";

const router = express.Router();

// Final endpoint: POST http://localhost:3001/api/upload
router.post("/upload", upload.single("file"), uploadDocument);

export default router;


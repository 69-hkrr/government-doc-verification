// server.js
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import documentRoutes from "./routes/documentRoutes.js";

const app = express();

// Allow frontend (React, etc.) to call this API
app.use(cors());

// To support JSON + form-data text fields together
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check (optional but useful)
app.get("/", (req, res) => {
  res.send("Government Document Verification API is running ✅");
});

// ⬇️ Document routes (create + read + update status)
// POST   /api/documents
// GET    /api/documents/:docId
// PATCH  /api/documents/:docId/status
app.use("/api/documents", documentRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 API Server running at http://localhost:${PORT}`);
});

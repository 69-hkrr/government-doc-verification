// server.js
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import uploadRoutes from "./routes/uploadRoutes.js";

const app = express();

// To support JSON + form-data text fields together
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// All upload-related routes under /api
app.use("/api", uploadRoutes);

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 API Server running at http://localhost:${PORT}`);
});

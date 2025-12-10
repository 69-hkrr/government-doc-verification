// src/pages/UploadPage.jsx
import { useState } from "react";
import api from "../api.js";

export default function UploadPage() {
  const [owner, setOwner] = useState("");
  const [docType, setDocType] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!file) {
      setError("Please select a file");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("owner", owner);
      formData.append("docType", docType);
      formData.append("file", file);

      const res = await api.post("/api/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (!res.data.success) {
        throw new Error(res.data.error || "Upload failed");
      }

      setResult(res.data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Citizen – Upload Document</h2>
      <p>Upload your CNIC / License / Vehicle Registration to register it on blockchain.</p>

      <form onSubmit={handleSubmit} style={{ marginTop: "1rem" }}>
        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Full Name (Owner)
            <br />
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              required
              style={{ width: "100%", padding: "0.5rem" }}
            />
          </label>
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Document Type
            <br />
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              required
              style={{ width: "100%", padding: "0.5rem" }}
            >
              <option value="">-- Select --</option>
              <option value="cnic">CNIC</option>
              <option value="license">Driving License</option>
              <option value="vehicle_reg">Vehicle Registration</option>
            </select>
          </label>
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Document File (image / PDF)
            <br />
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={(e) => setFile(e.target.files[0] || null)}
              required
              style={{ width: "100%" }}
            />
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Upload & Register"}
        </button>
      </form>

      {error && (
        <div style={{ marginTop: "1rem", color: "red" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            border: "1px solid #ddd",
            borderRadius: "4px",
          }}
        >
          <h3>Document Registered Successfully ✅</h3>
          <p>
            <b>Doc-ID:</b> <code>{result.docId}</code>
          </p>
          <p>
            <b>Owner:</b> {result.document.owner}
          </p>
          <p>
            <b>Type:</b> {result.document.docType}</p>
          <p>
            <b>Status:</b> {result.document.status}</p>
          <p>
            <b>IPFS CID:</b> <code>{result.ipfsCid}</code>
          </p>
          <p>
            <b>View Document:</b>{" "}
            <a
              href={result.ipfsGatewayUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open in IPFS
            </a>
          </p>
          <p style={{ color: "red" }}>
            ⚠ Save this Doc-ID. This is what you give to police / verifiers.
          </p>
        </div>
      )}
    </div>
  );
}


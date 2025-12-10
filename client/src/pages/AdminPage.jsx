// src/pages/AdminPage.jsx
import { useState } from "react";
import api from "../api.js";

export default function AdminPage() {
  const [docId, setDocId] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleUpdate = async () => {
    if (!docId.trim() || !status) {
      setError("Please enter Doc-ID and select a status.");
      return;
    }
    setError("");
    setResult(null);

    try {
      setLoading(true);
      const res = await api.patch(
        `/api/documents/${encodeURIComponent(docId.trim())}/status`,
        { status }
      );

      if (!res.data.success) {
        throw new Error(res.data.error || "Update failed");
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
      <h2>NADRA Admin – Approve / Reject</h2>
      <p>Admin verifies citizen data against NADRA DB and updates the status.</p>

      <div style={{ marginTop: "1rem" }}>
        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Doc-ID
            <br />
            <input
              type="text"
              value={docId}
              onChange={(e) => setDocId(e.target.value)}
              placeholder="e.g. DOC-570DF65799"
              style={{ width: "100%", padding: "0.5rem" }}
            />
          </label>
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            New Status
            <br />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ width: "100%", padding: "0.5rem" }}
            >
              <option value="">-- Select --</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="PENDING">PENDING</option>
            </select>
          </label>
        </div>

        <button onClick={handleUpdate} disabled={loading}>
          {loading ? "Updating..." : "Update Status"}
        </button>
      </div>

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
          <h3>Status Updated ✅</h3>
          <p>
            <b>Doc-ID:</b> <code>{result.docId}</code>
          </p>
          <p>
            <b>New Status:</b> {result.status}</p>
        </div>
      )}
    </div>
  );
}


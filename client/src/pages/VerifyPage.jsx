// src/pages/VerifyPage.jsx
import { useState } from "react";
import api from "../api.js";

export default function VerifyPage() {
  const [docId, setDocId] = useState("");
  const [loading, setLoading] = useState(false);
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState("");

  const handleVerify = async () => {
    if (!docId.trim()) {
      setError("Please enter a Doc-ID");
      return;
    }
    setError("");
    setDoc(null);

    try {
      setLoading(true);
      const res = await api.get(
        `/api/documents/${encodeURIComponent(docId.trim())}`
      );
      if (!res.data.success) {
        throw new Error(res.data.error || "Document not found");
      }
      setDoc(res.data.document);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = () => {
    if (!doc?.status) return null;
    const status = doc.status.toUpperCase();
    let color = "black";
    if (status === "APPROVED") color = "green";
    else if (status === "PENDING") color = "orange";
    else if (status === "REJECTED") color = "red";

    return <span style={{ color, fontWeight: "bold" }}>{status}</span>;
  };

  return (
    <div>
      <h2>Police – Verify Document</h2>
      <p>Enter the citizen&apos;s Doc-ID to verify their CNIC/license on blockchain.</p>

      <div style={{ marginTop: "1rem" }}>
        <input
          type="text"
          placeholder="e.g. DOC-570DF65799"
          value={docId}
          onChange={(e) => setDocId(e.target.value)}
          style={{ width: "100%", padding: "0.5rem" }}
        />
        <button
          onClick={handleVerify}
          disabled={loading}
          style={{ marginTop: "0.75rem" }}
        >
          {loading ? "Verifying..." : "Verify"}
        </button>
      </div>

      {error && (
        <div style={{ marginTop: "1rem", color: "red" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {doc && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            border: "1px solid #ddd",
            borderRadius: "4px",
          }}
        >
          <h3>Document Details</h3>
          <p>
            <b>Doc-ID:</b> <code>{doc.docID}</code>
          </p>
          <p>
            <b>Owner:</b> {doc.owner}
          </p>
          <p>
            <b>Type:</b> {doc.docType}</p>
          <p>
            <b>Status:</b> {renderStatus()}</p>
          <p>
            <b>IPFS CID:</b> <code>{doc.ipfsCid}</code>
          </p>
          {doc.ipfsCid && (
            <p>
              <b>View Document:</b>{" "}
              <a
                href={`https://gateway.pinata.cloud/ipfs/${doc.ipfsCid}`}
                target="_blank"
                rel="noreferrer"
              >
                Open in IPFS
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}


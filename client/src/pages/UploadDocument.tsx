import { useState } from "react";
import type { FormEvent } from "react";
import PageHeader from "../components/PageHeader";
import { postDocument } from "../api/documents";
import type { UploadResponse } from "../types/documents";

const DOCUMENT_TYPES = [
  { value: "cnic", label: "CNIC" },
  { value: "license", label: "Driving License" },
  { value: "vehicle_reg", label: "Vehicle Registration" },
  { value: "passport", label: "Passport" },
];

export default function UploadDocument() {
  const [fullName, setFullName] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResponse | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      setError("Please choose a document file");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("documentType", documentType);
      formData.append("file", file);

      const response = await postDocument(formData);
      setResult(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Upload Document"
        description="Pin the document to IPFS via Pinata and register it on Fabric in one flow."
      />

      {error && <div className="banner error">{error}</div>}

      <form className="card form" onSubmit={handleSubmit}>
        <label>
          <span>Full Name</span>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Citizen name"
            required
          />
        </label>

        <label>
          <span>Document Type</span>
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            required
          >
            <option value="">Select type</option>
            {DOCUMENT_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Document File</span>
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </label>

        <button type="submit" className="primary" disabled={loading}>
          {loading ? "Uploading…" : "Upload & Register"}
        </button>
      </form>

      {result && (
        <div className="card">
          <h3>Upload Successful</h3>
          <p>
            <strong>Doc ID:</strong> {result.docId}
          </p>
          {result.ipfsCid && (
            <p>
              <strong>IPFS CID:</strong> {result.ipfsCid}
            </p>
          )}
          {result.txId && (
            <p>
              <strong>Fabric Tx ID:</strong> {result.txId}
            </p>
          )}
          {result.ipfsGatewayUrl && (
            <p>
              <strong>Gateway Link:</strong>{" "}
              <a href={result.ipfsGatewayUrl} target="_blank" rel="noreferrer">
                View document
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { fetchDocumentById } from "../api/documents";
import type { DocumentRecord } from "../types/documents";
import { formatTimestamp, normalizeDocument } from "../utils/documents";

export default function DocumentDetails() {
  const { docId: routeDocId } = useParams();
  const navigate = useNavigate();

  const [inputDocId, setInputDocId] = useState(routeDocId || "");
  const [document, setDocument] = useState<DocumentRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = useCallback(async (id: string) => {
    if (!id) {
      setError("Enter a document ID to search");
      return;
    }

    setLoading(true);
    setError(null);
    setDocument(null);

    try {
      const data = await fetchDocumentById(id);
      if (!data.document) {
        throw new Error("Document not found");
      }
      setDocument(normalizeDocument(data.document as Record<string, unknown>));
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Lookup failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeDocId) {
      setInputDocId(routeDocId);
      handleLookup(routeDocId);
    }
  }, [routeDocId, handleLookup]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = inputDocId.trim();
    if (trimmed) {
      navigate(`/documents/${trimmed}`);
    } else {
      setError("Enter a document ID to search");
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Document Details"
        description="Fetch and validate the on-chain record for any document ID."
      />

      <form className="card form" onSubmit={onSubmit}>
        <label>
          <span>Document ID</span>
          <input
            type="text"
            value={inputDocId}
            onChange={(e) => setInputDocId(e.target.value)}
            placeholder="DOC-XXXX"
          />
        </label>
        <button type="submit" className="primary" disabled={loading}>
          {loading ? "Searching…" : "Find Document"}
        </button>
      </form>

      {error && <div className="banner error">{error}</div>}

      {document && (
        <div className="card details">
          <div className="details-row">
            <span>Doc ID</span>
            <strong>{document.docId}</strong>
          </div>
          <div className="details-row">
            <span>Owner</span>
            <strong>{document.owner || "—"}</strong>
          </div>
          <div className="details-row">
            <span>Document Type</span>
            <strong>{document.docType || "—"}</strong>
          </div>
          <div className="details-row">
            <span>Status</span>
            <StatusBadge status={document.status} />
          </div>
          <div className="details-row">
            <span>Last Updated</span>
            <strong>{formatTimestamp(document.timestamp)}</strong>
          </div>
          {document.ipfsCid && (
            <div className="details-row">
              <span>IPFS CID</span>
              <strong>{document.ipfsCid}</strong>
            </div>
          )}
          {document.ipfsGatewayUrl && (
            <div className="details-row">
              <span>IPFS Gateway</span>
              <a href={document.ipfsGatewayUrl} target="_blank" rel="noreferrer">
                Open file
              </a>
            </div>
          )}
          {document.uploadedByOrg && (
            <div className="details-row">
              <span>Uploaded By</span>
              <strong>{document.uploadedByOrg}</strong>
            </div>
          )}
          {document.fileHash && (
            <div className="details-row">
              <span>File Hash</span>
              <strong className="mono">{document.fileHash}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

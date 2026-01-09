import { Link } from "react-router-dom";
import type { DocumentRecord } from "../types/documents";
import StatusBadge from "./StatusBadge";
import { formatTimestamp } from "../utils/documents";

interface DocumentTableProps {
  documents: DocumentRecord[];
  isLoading?: boolean;
  emptyState?: string;
}

export default function DocumentTable({
  documents,
  isLoading = false,
  emptyState = "No documents to display",
}: DocumentTableProps) {
  if (isLoading) {
    return <div className="card">Loading documents…</div>;
  }

  if (!documents.length) {
    return <div className="card">{emptyState}</div>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Doc ID</th>
            <th>Owner</th>
            <th>Type</th>
            <th>Status</th>
            <th>Last Updated</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc, index) => {
            const key = doc.docId || doc.fileHash || `doc-${index}`;
            return (
              <tr key={key}>
              <td>{doc.docId || "—"}</td>
              <td>{doc.owner || "—"}</td>
              <td>{doc.docType || "—"}</td>
              <td>
                <StatusBadge status={doc.status} />
              </td>
              <td>{formatTimestamp(doc.timestamp)}</td>
              <td>
                {doc.docId ? (
                  <Link to={`/documents/${doc.docId}`} className="link-button">
                    Details
                  </Link>
                ) : (
                  "—"
                )}
              </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

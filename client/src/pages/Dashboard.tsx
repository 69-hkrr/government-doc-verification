import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import DocumentTable from "../components/DocumentTable";
import { useDocuments } from "../hooks/useDocuments";

const STATUS_LIST = [
  { key: "PENDING", label: "Pending", accent: "orange" as const },
  { key: "APPROVED", label: "Approved", accent: "green" as const },
  { key: "REJECTED", label: "Rejected", accent: "purple" as const },
];

export default function Dashboard() {
  const { documents, stats, loading, error, reload } = useDocuments();
  const latestDocuments = documents.slice(0, 5);

  return (
    <div className="page">
      <PageHeader
        title="Document Dashboard"
        description="Monitor document submissions, status distribution, and blockchain activity."
        actions={
          <button className="primary" onClick={reload} disabled={loading}>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        }
      />

      {error && <div className="banner error">{error}</div>}

      <div className="stats-grid">
        <StatCard label="Total Documents" value={documents.length} accent="blue" />
        {STATUS_LIST.map((status) => (
          <StatCard
            key={status.key}
            label={`${status.label}`}
            value={stats[status.key] || 0}
            accent={status.accent}
          />
        ))}
      </div>

      <section className="card">
        <div className="section-header">
          <div>
            <h3>Recent Documents</h3>
            <p>Latest submissions synced from Hyperledger Fabric.</p>
          </div>
          <Link to="/documents" className="link-button">
            View all
          </Link>
        </div>
        <DocumentTable
          documents={latestDocuments}
          isLoading={loading}
          emptyState="No documents submitted yet"
        />
      </section>
    </div>
  );
}

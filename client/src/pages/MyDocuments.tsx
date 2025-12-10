import DocumentTable from "../components/DocumentTable";
import PageHeader from "../components/PageHeader";
import { useDocuments } from "../hooks/useDocuments";

export default function MyDocuments() {
  const { documents, loading, error, reload } = useDocuments();

  return (
    <div className="page">
      <PageHeader
        title="All Documents"
        description="Search and review every document stored on the ledger."
        actions={
          <button className="secondary" onClick={reload} disabled={loading}>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        }
      />

      {error && <div className="banner error">{error}</div>}

      <DocumentTable documents={documents} isLoading={loading} />
    </div>
  );
}

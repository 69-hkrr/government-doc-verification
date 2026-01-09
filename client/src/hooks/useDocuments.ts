import { useCallback, useEffect, useState } from "react";
import { fetchDocuments } from "../api/documents";
import type { DocumentRecord } from "../types/documents";
import { deriveStats, normalizeDocument } from "../utils/documents";

export function useDocuments(autoLoad = true) {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDocuments();
      const normalized = (data.documents || []).map((doc) => normalizeDocument(doc));
      setDocuments(normalized);
      setStats(data.stats && Object.keys(data.stats).length ? data.stats : deriveStats(normalized));
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load documents";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) {
      load();
    }
  }, [autoLoad, load]);

  return {
    documents,
    stats,
    loading,
    error,
    reload: load,
  };
}

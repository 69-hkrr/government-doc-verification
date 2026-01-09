import type { DocumentRecord, DocumentStatus } from "../types/documents";

const KNOWN_STATUSES: DocumentStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "UNKNOWN",
];

export function normalizeDocument(input: Record<string, unknown> = {}): DocumentRecord {
  const statusRaw = String(input.status || input["Status"] || "UNKNOWN").toUpperCase();
  const status = (KNOWN_STATUSES.includes(statusRaw as DocumentStatus)
    ? statusRaw
    : "UNKNOWN") as DocumentStatus;

  const docId =
    (input.docId as string) ||
    (input.docID as string) ||
    (input.id as string) ||
    "";

  return {
    docId,
    owner: (input.owner as string) || (input.fullName as string) || "",
    docType:
      (input.docType as string) ||
      (input.documentType as string) ||
      (input.type as string) ||
      "",
    status,
    ipfsCid:
      (input.ipfsCid as string) ||
      (input.cid as string) ||
      (input.ipfsHash as string) ||
      undefined,
    ipfsGatewayUrl: (input.ipfsGatewayUrl as string) || undefined,
    timestamp:
      (input.timestamp as string) ||
      (input.updatedAt as string) ||
      (input.createdAt as string) ||
      undefined,
    fileHash: (input.fileHash as string) || (input.hash as string) || undefined,
    fileType: (input.fileType as string) || (input.mimetype as string) || undefined,
    uploadedByOrg: (input.uploadedByOrg as string) || undefined,
    raw: input,
  };
}

export function deriveStats(documents: DocumentRecord[]) {
  return documents.reduce<Record<string, number>>((acc, doc) => {
    const status = doc.status || "UNKNOWN";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
}

export function formatTimestamp(value?: string) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

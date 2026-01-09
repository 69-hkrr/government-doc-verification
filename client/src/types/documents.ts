export type DocumentStatus = "PENDING" | "APPROVED" | "REJECTED" | "UNKNOWN";

export interface DocumentRecord {
  docId: string;
  owner?: string;
  docType?: string;
  status: DocumentStatus;
  ipfsCid?: string;
  ipfsGatewayUrl?: string;
  timestamp?: string;
  fileHash?: string;
  fileType?: string;
  uploadedByOrg?: string;
  raw?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface DocumentsResponse {
  success: boolean;
  documents: DocumentRecord[];
  stats?: Record<string, number>;
  count?: number;
}

export interface UploadResponse {
  success: boolean;
  docId: string;
  ipfsCid?: string;
  ipfsGatewayUrl?: string;
  blockchainRecord?: Record<string, unknown>;
  txId?: string;
  message?: string;
}

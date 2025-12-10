import apiClient from "./client";
import type {
  DocumentsResponse,
  DocumentRecord,
  UploadResponse,
} from "../types/documents";

export async function fetchDocuments() {
  const { data } = await apiClient.get<DocumentsResponse>("/documents");
  return data;
}

export async function fetchDocumentById(docId: string) {
  const { data } = await apiClient.get<{ success: boolean; document: DocumentRecord }>(
    `/documents/${docId}`
  );
  return data;
}

export async function postDocument(formData: FormData) {
  const { data } = await apiClient.post<UploadResponse>("/documents", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

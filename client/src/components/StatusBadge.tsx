import type { DocumentStatus } from "../types/documents";

const STATUS_CLASSES: Record<DocumentStatus, string> = {
  PENDING: "status-badge pending",
  APPROVED: "status-badge approved",
  REJECTED: "status-badge rejected",
  UNKNOWN: "status-badge unknown",
};

interface StatusBadgeProps {
  status?: DocumentStatus;
}

export default function StatusBadge({ status = "UNKNOWN" }: StatusBadgeProps) {
  const label = status.toUpperCase() as DocumentStatus;
  return <span className={STATUS_CLASSES[label] || STATUS_CLASSES.UNKNOWN}>{label}</span>;
}

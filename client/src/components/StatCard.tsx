interface StatCardProps {
  label: string;
  value: number | string;
  accent?: "purple" | "green" | "orange" | "blue";
}

export default function StatCard({ label, value, accent = "blue" }: StatCardProps) {
  return (
    <div className={`stat-card ${accent}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  );
}

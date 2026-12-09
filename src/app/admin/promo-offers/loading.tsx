export default function Loading() {
  return (
    <div style={{ padding: "24px 32px" }}>
      <div style={{ height: 32, width: 220, borderRadius: 8, background: "var(--line)", marginBottom: 24 }} className="animate-pulse" />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{ height: 72, borderRadius: 14, background: "var(--card)", border: "1px solid var(--line)" }} className="animate-pulse" />
        ))}
      </div>
    </div>
  );
}

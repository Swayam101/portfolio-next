export function SectionHeading({ num, label }: { num: string; label: string }) {
  return (
    <div
      className="flex items-center gap-3 mb-6"
      style={{
        borderBottom: "1px solid rgba(var(--pacific-blue-rgb), 0.22)",
        paddingBottom: "0.85rem",
      }}
    >
      <span
        className="font-['Bebas_Neue'] shrink-0 text-[var(--pacific-blue)]"
        style={{ fontSize: "0.78rem", letterSpacing: "0.24em" }}
      >
        {num}
      </span>
      <div
        style={{
          flex: 1,
          height: "1px",
          background: "rgba(var(--pacific-blue-rgb), 0.18)",
        }}
      />
      <span
        className="font-['Bebas_Neue'] shrink-0 text-[var(--yale-blue)]"
        style={{ fontSize: "1rem", letterSpacing: "0.14em" }}
      >
        {label.toUpperCase()}
      </span>
    </div>
  );
}

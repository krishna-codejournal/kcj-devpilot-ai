
export default function Sidebar({ selected, onSelect }: any) {
  const apps = [
    { id: "qa", label: "Conversational QA Assistant" },
    { id: "issue", label: "Issue Analyzer Assistant" },
    { id: "export", label: "Data Export Utility" }
  ];

  return (
    <div style={{ width: 250, background: "#111", color: "#fff", padding: 20 }}>
      <h3>DevPilot AI</h3>
      {apps.map(app => (
        <div key={app.id}
             style={{ padding: 10, cursor: "pointer", background: selected === app.id ? "#333" : "none" }}
             onClick={() => onSelect(app.id)}>
          {app.label}
        </div>
      ))}
    </div>
  );
}

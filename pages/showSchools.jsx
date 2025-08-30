import { useEffect, useState } from "react";

export default function ShowSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/schools");
        const data = await res.json();
        if (data.ok) setSchools(data.data);
        else setError(data.message || "Failed to load");
      } catch (e) {
        setError("Network error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;
  if (error) return <p style={{ padding: 20, color: "#dc2626" }}>{error}</p>;

  return (
    <div style={{ maxWidth: 1100, margin: "20px auto", padding: 16 }}>
      <h1 style={{ fontSize: 28, marginBottom: 16 }}>Schools</h1>
      <div style={grid}>
        {schools.map((s) => (
          <article key={s.id} style={card}>
            <div
              style={{
                width: "100%",
                aspectRatio: "4/3",
                overflow: "hidden",
                borderRadius: 12,
                background: "#f3f4f6",
              }}
            >
              {s.image && (
                <img
                  src={s.image}
                  alt={s.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              )}
            </div>
            <div style={{ padding: "10px 2px" }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                {s.name}
              </h3>
              <div style={{ color: "#4b5563" }}>{s.address}</div>
              <div style={{ color: "#6b7280", marginTop: 2 }}>{s.city}</div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
  gap: 16,
};

const card = {
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: 10,
  background: "white",
  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
};

export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: "20px auto", padding: 16 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>School Portal</h1>
      <ul>
        <li>
          <a href="/addSchool" style={{ color: "#2563eb" }}>
            Add School
          </a>
        </li>
        <li>
          <a href="/showSchools" style={{ color: "#2563eb" }}>
            Show Schools
          </a>
        </li>
      </ul>
    </main>
  );
}

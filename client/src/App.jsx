import { useState, useEffect } from "react";

function App() {
  const [topic, setTopic] = useState("");
  const [debates, setDebates] = useState([]);

  // Charger les débats existants
  useEffect(() => {
    fetch("http://localhost:3000/debates")
      .then((res) => res.json())
      .then((data) => setDebates(data));
  }, []);

  // Créer un nouveau débat
  const createDebate = async () => {
    if (!topic) return alert("Donne un sujet de débat !");
    const res = await fetch("http://localhost:3000/create-debate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic })
    });
    const data = await res.json();
    window.location.href = `/chat.html?room=${data.id}`;
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Débats en ligne 💬</h1>

      <div style={{ marginBottom: "2rem" }}>
        <input
          type="text"
          placeholder="Sujet du débat"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          style={{ padding: "0.5rem", width: "250px", marginRight: "1rem" }}
        />
        <button onClick={createDebate} style={{ padding: "0.5rem 1rem" }}>
          Créer un débat
        </button>
      </div>

      <h2>Liste des débats disponibles</h2>
      <ul>
        {debates.map((debate) => (
          <li key={debate.id} style={{ marginBottom: "0.5rem" }}>
            <strong>{debate.topic}</strong> —{" "}
            <a href={`/chat.html?room=${debate.id}`}>Rejoindre</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;

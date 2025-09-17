import { useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:3001");

export default function App() {
  const [step, setStep] = useState("home");
  const [subject, setSubject] = useState("");
  const [debates, setDebates] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [debateId, setDebateId] = useState(null);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (step === "home") {
      fetch("http://localhost:3001/debates")
        .then((res) => res.json())
        .then(setDebates);
    }
  }, [step]);

  useEffect(() => {
    socket.on("chatHistory", (msgs) => setMessages(msgs));
    socket.on("receiveMessage", (msg) =>
      setMessages((m) => [...m, msg])
    );
    socket.on("setAsOwner", () => setIsOwner(true));
    socket.on("setAsViewer", () => setIsOwner(false));
  }, []);

  const createDebate = async () => {
    const res = await fetch("http://localhost:3001/create-debate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject }),
    });
    const data = await res.json();
    joinDebate(data.debateId);
  };

  const joinDebate = (id) => {
    setDebateId(id);
    socket.emit("joinDebate", id);
    setStep("chat");
  };

  const sendMessage = () => {
    if (!input.trim()) return;
    socket.emit("sendMessage", { debateId, message: input });
    setInput("");
  };

  if (step === "home") {
    return (
      <div className="p-8 max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-4">Créer un débat</h1>
        <input
          className="border p-2 w-full mb-2"
          placeholder="Sujet du débat"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded w-full"
          onClick={createDebate}
        >
          Créer et rejoindre
        </button>

        <h2 className="text-xl font-bold mt-6 mb-2">Débats existants</h2>
        <ul className="space-y-2">
          {debates.map((d) => (
            <li
              key={d.id}
              className="border p-2 rounded cursor-pointer hover:bg-gray-100"
              onClick={() => joinDebate(d.id)}
            >
              {d.subject}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (step === "chat") {
    return (
      <div className="p-8 max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-4">Débat</h1>
        <div className="border h-64 overflow-y-auto p-2 mb-2 bg-gray-50">
          {messages.map((m, i) => (
            <div key={i} className="mb-1">{m.message}</div>
          ))}
        </div>
        {isOwner ? (
          <div className="flex">
            <input
              className="border p-2 flex-1"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              className="bg-blue-500 text-white px-4 ml-2 rounded"
              onClick={sendMessage}
            >
              Envoyer
            </button>
          </div>
        ) : (
          <div className="text-gray-500 italic">
            Vous êtes spectateur. Seul le créateur peut parler.
          </div>
        )}
      </div>
    );
  }
}

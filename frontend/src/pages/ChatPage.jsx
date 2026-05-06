import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import TypingMessage from "../components/TypingMessage";

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  // --- PERBAIKAN: useEffect yang aman dari Infinite Loop ---
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      navigate("/");
      return;
    }

    // Parsing dilakukan di DALAM useEffect
    const userObj = JSON.parse(storedUser);

    const initChat = async () => {
      try {
        const res = await axios.post(
          "http://localhost:8080/api/chat/sessions",
          { userId: userObj.id },
        );

        const activeSessionId =
          res.data.id || res.data.sessionId || res.data.id_session;
        setSessionId(activeSessionId);

        if (!activeSessionId) {
          console.error(
            "Sistem Peringatan: Gagal membaca ID dari Backend",
            res.data,
          );
        }

        setMessages([
          {
            sender: "BOT",
            content: `Halo **${userObj.fullName}**! Selamat datang di DermaSync Clinic. Ceritakan keluhan kulitmu hari ini.`,
          },
        ]);
      } catch (error) {
        console.error(error);
      }
    };
    initChat();
  }, [navigate]); // Dependency array yang aman (tidak memuat objek dinamis)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    if (!sessionId) {
      alert(
        "Sesi chat belum terhubung ke database. Silakan Refresh (F5) halaman ini.",
      );
      return;
    }

    const userMessage = { sender: "USER", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        `http://localhost:8080/api/chat/sessions/${sessionId}/messages`,
        { content: userMessage.content },
      );
      setMessages((prev) => [...prev, response.data]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: "BOT", content: "_Koneksi server terputus._" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fade-in"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      {/* ── NAVBAR ── */}
      <div
        style={{
          width: "100%",
          backgroundColor: "rgba(255,255,255,0.9)",
          backdropFilter: "blur(10px)",
          padding: "20px 30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
          zIndex: 10,
          boxSizing: "border-box",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              color: "#1a535c",
              fontSize: "20px",
              letterSpacing: "-0.5px",
            }}
          >
            DERMASYNC
          </h2>
          <span
            style={{
              fontSize: "11px",
              color: "#4ecdc4",
              fontWeight: "700",
              letterSpacing: "1px",
            }}
          >
            AI CONSULTANT
          </span>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="btn-hover"
            onClick={() => navigate("/shop")}
            style={{
              background: "#e9f7f6",
              border: "none",
              color: "#1a535c",
              padding: "8px 16px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "13px",
            }}
          >
            🛒 Beli Skincare
          </button>

          <button
            className="btn-hover"
            onClick={() => {
              localStorage.removeItem("user");
              navigate("/");
            }}
            style={{
              background: "#fff0f0",
              border: "none",
              color: "#ff6b6b",
              padding: "8px 16px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "13px",
            }}
          >
            Akhiri Sesi
          </button>
        </div>
      </div>

      {/* ── MESSAGES ── */}
      <div
        style={{
          flex: 1,
          width: "100%",
          maxWidth: "750px",
          display: "flex",
          flexDirection: "column",
          padding: "30px 20px",
          overflowY: "auto",
          boxSizing: "border-box",
        }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            className="fade-in"
            style={{
              alignSelf: msg.sender === "USER" ? "flex-end" : "flex-start",
              maxWidth: "80%",
              marginBottom: "20px",
            }}
          >
            <span
              style={{
                display: "block",
                fontSize: "11px",
                color: "#999",
                marginBottom: "6px",
                textAlign: msg.sender === "USER" ? "right" : "left",
                marginLeft: msg.sender === "BOT" ? "15px" : "0",
                marginRight: msg.sender === "USER" ? "15px" : "0",
              }}
            >
              {msg.sender === "USER" ? "Anda" : "Derma AI"}
            </span>
            <div
              style={{
                backgroundColor: msg.sender === "USER" ? "#1a535c" : "#ffffff",
                color: msg.sender === "USER" ? "#ffffff" : "#333333",
                padding: "16px 20px",
                borderRadius:
                  msg.sender === "USER"
                    ? "20px 20px 4px 20px"
                    : "20px 20px 20px 4px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
                fontSize: "15px",
                lineHeight: "1.6",
                textAlign: "left", // <--- PERUBAHAN ADA DI SINI
              }}
            >
              <TypingMessage content={msg.content} sender={msg.sender} />
            </div>
          </div>
        ))}
        {isLoading && (
          <div
            className="fade-in"
            style={{
              alignSelf: "flex-start",
              marginLeft: "15px",
              backgroundColor: "#fff",
              padding: "12px 20px",
              borderRadius: "20px 20px 20px 4px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
            }}
          >
            <span
              style={{ fontSize: "13px", color: "#4ecdc4", fontWeight: "600" }}
            >
              Membaca pesan...
            </span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* ── INPUT BAR ── */}
      <div
        style={{
          width: "100%",
          maxWidth: "750px",
          padding: "20px",
          background: "linear-gradient(transparent, #f4f7f6 20%)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            backgroundColor: "#ffffff",
            padding: "10px",
            borderRadius: "30px",
            boxShadow: "0 15px 35px rgba(0,0,0,0.06)",
          }}
        >
          <input
            className="input-focus"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Ceritakan kondisi Anda saat ini..."
            style={{
              flex: 1,
              border: "none",
              padding: "12px 20px",
              outline: "none",
              background: "transparent",
              fontSize: "15px",
            }}
          />
          <button
            className="btn-hover"
            onClick={handleSendMessage}
            style={{
              backgroundColor: "#1a535c",
              color: "white",
              border: "none",
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: "18px",
            }}
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;

import { useState } from "react";
import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const roleParams = new URLSearchParams(location.search).get("role") || "user";

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:8080/api/users/login",
        { username, password },
      );
      if (roleParams === "admin" && response.data.role.name !== "ADMIN") {
        alert("Akses Ditolak! Anda bukan Admin.");
        return;
      }
      localStorage.setItem("user", JSON.stringify(response.data));
      navigate(roleParams === "admin" ? "/admin" : "/chat");
    } catch (error) {
      alert("Username atau Password salah!");
    }
  };

  return (
    <div
      className="fade-in"
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          padding: "50px 40px",
          borderRadius: "24px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.04)",
          width: "100%",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        <h1 style={{ color: "#1a535c", margin: "0 0 5px 0", fontSize: "28px" }}>
          DERMASYNC
        </h1>
        <p
          style={{
            color: roleParams === "admin" ? "#ff6b6b" : "#4ecdc4",
            fontWeight: "700",
            fontSize: "12px",
            marginBottom: "35px",
            letterSpacing: "1px",
          }}
        >
          LOGIN {roleParams.toUpperCase()}
        </p>
        <form
          onSubmit={handleLogin}
          style={{ display: "flex", flexDirection: "column", gap: "18px" }}
        >
          <input
            className="input-focus"
            type="text"
            placeholder="Username"
            style={{
              padding: "14px 20px",
              borderRadius: "12px",
              border: "1px solid #eaeaea",
              backgroundColor: "#f9fbfb",
              fontSize: "14px",
            }}
            required
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            className="input-focus"
            type="password"
            placeholder="Kata Sandi"
            style={{
              padding: "14px 20px",
              borderRadius: "12px",
              border: "1px solid #eaeaea",
              backgroundColor: "#f9fbfb",
              fontSize: "14px",
            }}
            required
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            className="btn-hover"
            type="submit"
            style={{
              backgroundColor: "#1a535c",
              color: "white",
              padding: "15px",
              borderRadius: "12px",
              border: "none",
              fontWeight: "600",
              cursor: "pointer",
              fontSize: "15px",
              marginTop: "10px",
            }}
          >
            Masuk Sekarang
          </button>
        </form>
        {roleParams === "user" && (
          <Link
            to="/register"
            style={{
              display: "block",
              fontSize: "13px",
              color: "#4ecdc4",
              marginTop: "25px",
              textDecoration: "none",
              fontWeight: "600",
            }}
          >
            Daftar Akun Baru
          </Link>
        )}
        <button
          onClick={() => navigate("/")}
          style={{
            background: "none",
            border: "none",
            fontSize: "13px",
            color: "#999",
            marginTop: "15px",
            cursor: "pointer",
            transition: "color 0.2s",
          }}
          onMouseOver={(e) => (e.target.style.color = "#1a535c")}
          onMouseOut={(e) => (e.target.style.color = "#999")}
        >
          ← Kembali ke Portal
        </button>
      </div>
    </div>
  );
};

export default LoginPage;

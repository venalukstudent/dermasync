import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    username: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8080/api/users/register", formData);
      alert("Sukses!");
      navigate("/login?role=user");
    } catch (error) {
      alert("Gagal");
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
          maxWidth: "450px",
          textAlign: "center",
        }}
      >
        <h1 style={{ color: "#1a535c", margin: "0 0 5px 0" }}>DERMASYNC</h1>
        <p
          style={{
            color: "#4ecdc4",
            fontWeight: "700",
            fontSize: "12px",
            marginBottom: "35px",
            letterSpacing: "1px",
          }}
        >
          PENDAFTARAN PASIEN BARU
        </p>
        <form
          onSubmit={handleRegister}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            textAlign: "left",
          }}
        >
          {[
            { placeholder: "Nama Lengkap", key: "fullName", type: "text" },
            { placeholder: "Email", key: "email", type: "email" },
            { placeholder: "Username", key: "username", type: "text" },
            { placeholder: "Password", key: "password", type: "password" },
          ].map(({ placeholder, key, type }) => (
            <input
              key={key}
              className="input-focus"
              type={type}
              placeholder={placeholder}
              style={{
                padding: "14px",
                borderRadius: "12px",
                border: "1px solid #eaeaea",
                backgroundColor: "#f9fbfb",
              }}
              required
              onChange={(e) =>
                setFormData({ ...formData, [key]: e.target.value })
              }
            />
          ))}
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
              marginTop: "10px",
            }}
          >
            Buat Akun
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;

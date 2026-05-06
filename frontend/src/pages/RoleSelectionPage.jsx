import { useNavigate } from "react-router-dom";

const RoleSelectionPage = () => {
  const navigate = useNavigate();

  return (
    <div
      className="fade-in"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1
        style={{
          color: "#1a535c",
          marginBottom: "5px",
          fontSize: "36px",
          letterSpacing: "-1px",
        }}
      >
        DERMASYNC
      </h1>
      <p style={{ color: "#888", marginBottom: "50px", fontSize: "15px" }}>
        Pilih portal masuk Anda
      </p>
      <div style={{ display: "flex", gap: "25px" }}>
        <div
          className="card-hover"
          onClick={() => navigate("/login?role=admin")}
          style={{
            backgroundColor: "#fff",
            padding: "40px",
            borderRadius: "24px",
            cursor: "pointer",
            boxShadow: "0 10px 30px rgba(0,0,0,0.04)",
            textAlign: "center",
            width: "220px",
            border: "1px solid #eaeaea",
          }}
        >
          <h2 style={{ color: "#1a535c", margin: 0, fontSize: "22px" }}>
            Portal Admin
          </h2>
          <p
            style={{
              fontSize: "13px",
              color: "#999",
              marginTop: "12px",
              lineHeight: "1.5",
            }}
          >
            Kelola produk, inventaris & pantau analitik klinik
          </p>
        </div>
        <div
          className="card-hover"
          onClick={() => navigate("/login?role=user")}
          style={{
            backgroundColor: "#1a535c",
            padding: "40px",
            borderRadius: "24px",
            cursor: "pointer",
            boxShadow: "0 10px 30px rgba(26,83,92,0.2)",
            textAlign: "center",
            width: "220px",
          }}
        >
          <h2 style={{ color: "#fff", margin: 0, fontSize: "22px" }}>
            Portal Pasien
          </h2>
          <p
            style={{
              fontSize: "13px",
              color: "#4ecdc4",
              marginTop: "12px",
              lineHeight: "1.5",
            }}
          >
            Konsultasi AI & lihat rekomendasi skincare
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;

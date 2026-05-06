import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ShopPage = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  // --- FITUR BARU: State untuk menyimpan teks pencarian ---
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/admin/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => {
    fetchProducts();
  }, []);

  const addToCart = (product) => {
    if (product.stock <= 0) return alert("Stok habis!");

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Melebihi stok yang ada!");
          return prevCart;
        }
        return prevCart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prevCart,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
        },
      ];
    });
  };

  const calculateTotal = () =>
    cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const user = JSON.parse(localStorage.getItem("user"));

    const payload = {
      userId: user.id,
      totalAmount: calculateTotal(),
      items: cart,
    };

    try {
      await axios.post("http://localhost:8080/api/orders/checkout", payload);
      alert("Checkout Berhasil! Transaksi selesai dan stok telah berkurang.");
      setCart([]);
      fetchProducts();
    } catch (error) {
      alert(
        "Gagal Checkout: " +
          (error.response?.data?.message || "Kesalahan Server"),
      );
    }
  };

  // --- FITUR BARU: Logika penyaringan (filtering) data produk ---
  // Produk akan disaring berdasarkan Nama atau Deskripsi yang cocok dengan teks pencarian
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div
      className="fade-in"
      style={{
        padding: "40px",
        maxWidth: "1200px",
        margin: "0 auto",
        display: "flex",
        gap: "30px",
      }}
    >
      {/* BAGIAN KATALOG KIRI */}
      <div style={{ flex: 2 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h1 style={{ color: "#1a535c", margin: 0 }}>Katalog Skincare</h1>
          <button
            className="btn-hover"
            onClick={() => navigate("/chat")}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "1px solid #1a535c",
              background: "transparent",
              color: "#1a535c",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Kembali ke Chat AI
          </button>
        </div>

        {/* --- FITUR BARU: Input Search Bar --- */}
        <div style={{ marginBottom: "30px" }}>
          <input
            className="input-focus"
            type="text"
            placeholder="Cari nama produk atau fungsi (misal: sunsreen, serum)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "14px 20px",
              borderRadius: "12px",
              border: "1px solid #eaeaea",
              backgroundColor: "#ffffff",
              color: "#333333",
              fontSize: "15px",
              boxSizing: "border-box",
              boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
            }}
          />
        </div>

        {/* Jika produk yang dicari tidak ada */}
        {filteredProducts.length === 0 && (
          <div
            style={{ textAlign: "center", padding: "40px 0", color: "#999" }}
          >
            <p style={{ fontSize: "16px", margin: 0 }}>
              Maaf, produk tidak ditemukan.
            </p>
            <p style={{ fontSize: "13px", marginTop: "5px" }}>
              Coba gunakan kata kunci lain.
            </p>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          {/* Mapping menggunakan filteredProducts, bukan lagi products */}
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="card-hover"
              style={{
                backgroundColor: "#fff",
                padding: "20px",
                borderRadius: "16px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <h3 style={{ margin: "0 0 10px", color: "#333" }}>{p.name}</h3>
              <p
                style={{
                  fontSize: "13px",
                  color: "#666",
                  minHeight: "40px",
                  flex: 1,
                }}
              >
                {p.description}
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "20px",
                }}
              >
                <div>
                  <span
                    style={{
                      display: "block",
                      fontWeight: "bold",
                      color: "#1a535c",
                    }}
                  >
                    Rp {p.price.toLocaleString()}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      color: p.stock > 0 ? "#4ecdc4" : "#ff6b6b",
                    }}
                  >
                    Sisa stok: {p.stock}
                  </span>
                </div>
                <button
                  className="btn-hover"
                  onClick={() => addToCart(p)}
                  disabled={p.stock <= 0}
                  style={{
                    padding: "8px 15px",
                    backgroundColor: p.stock > 0 ? "#1a535c" : "#ccc",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    cursor: p.stock > 0 ? "pointer" : "not-allowed",
                  }}
                >
                  + Keranjang
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BAGIAN KERANJANG KANAN */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            backgroundColor: "#fff",
            padding: "25px",
            borderRadius: "20px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
            position: "sticky",
            top: "40px",
          }}
        >
          <h2 style={{ margin: "0 0 20px", color: "#1a535c" }}>
            Keranjang Belanja
          </h2>

          {cart.length === 0 ? (
            <p
              style={{
                fontSize: "14px",
                color: "#999",
                textAlign: "center",
                margin: "40px 0",
              }}
            >
              Keranjang masih kosong.
            </p>
          ) : (
            <div>
              {cart.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "15px",
                    paddingBottom: "15px",
                    borderBottom: "1px solid #f0f0f0",
                  }}
                >
                  <div>
                    <h4
                      style={{
                        margin: "0 0 5px",
                        color: "#333",
                        fontSize: "14px",
                      }}
                    >
                      {item.name}
                    </h4>
                    <span style={{ fontSize: "12px", color: "#666" }}>
                      {item.quantity}x @ Rp {item.price.toLocaleString()}
                    </span>
                  </div>
                  <span
                    style={{
                      fontWeight: "bold",
                      color: "#1a535c",
                      fontSize: "14px",
                    }}
                  >
                    Rp {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "20px",
                  marginBottom: "20px",
                  paddingTop: "10px",
                }}
              >
                <span style={{ fontWeight: "bold", color: "#333" }}>
                  Total Bayar:
                </span>
                <span
                  style={{
                    fontWeight: "bold",
                    color: "#1a535c",
                    fontSize: "18px",
                  }}
                >
                  Rp {calculateTotal().toLocaleString()}
                </span>
              </div>

              <button
                className="btn-hover"
                onClick={handleCheckout}
                style={{
                  width: "100%",
                  padding: "15px",
                  backgroundColor: "#4ecdc4",
                  color: "#fff",
                  border: "none",
                  borderRadius: "12px",
                  fontWeight: "bold",
                  fontSize: "15px",
                  cursor: "pointer",
                }}
              >
                Proses Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopPage;

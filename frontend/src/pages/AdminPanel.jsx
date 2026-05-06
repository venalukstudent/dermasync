import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const AdminPanel = () => {
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  // State untuk Filter Grafik
  const [chartFilter, setChartFilter] = useState("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  // State untuk Manajemen Produk
  const [selectedProductId, setSelectedProductId] = useState("");
  const [adminSearchQuery, setAdminSearchQuery] = useState("");

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const navigate = useNavigate();

  // TEMA WARNA DARK MODE
  const theme = {
    bgApp: "#0b1120",
    bgCard: "#1e293b",
    textMain: "#f8fafc",
    textMuted: "#94a3b8",
    border: "#334155",
    accentPurple: "#a855f7",
    accentBlue: "#3b82f6",
    accentGreen: "#10b981",
    accentRed: "#ef4444",
  };

  const fetchAdminData = async () => {
    try {
      const resStats = await axios.get(
        "http://localhost:8080/api/admin/dashboard-stats",
      );
      const resProds = await axios.get(
        "http://localhost:8080/api/admin/products",
      );
      const resOrders = await axios.get(
        "http://localhost:8080/api/orders/history",
      );
      setStats(resStats.data);
      setProducts(resProds.data);
      setOrders(resOrders.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();

    // --- SOLUSI BORDER PUTIH ---
    // Memaksa margin browser menjadi 0 dan background menjadi gelap
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.backgroundColor = theme.bgApp;

    // Cleanup: mengembalikan setting browser saat admin log out (pindah ke halaman login/shop)
    return () => {
      document.body.style.margin = "";
      document.body.style.padding = "";
      document.body.style.backgroundColor = "";
    };
  }, []);

  // --- LOGIKA GRAFIK ---
  const getChartData = () => {
    let filteredOrders = orders;
    const now = new Date();
    if (chartFilter === "today") {
      filteredOrders = orders.filter(
        (o) => new Date(o.orderDate).toDateString() === now.toDateString(),
      );
    } else if (chartFilter === "week") {
      const lastWeek = new Date();
      lastWeek.setDate(now.getDate() - 7);
      filteredOrders = orders.filter((o) => new Date(o.orderDate) >= lastWeek);
    } else if (chartFilter === "month") {
      const lastMonth = new Date();
      lastMonth.setMonth(now.getMonth() - 1);
      filteredOrders = orders.filter((o) => new Date(o.orderDate) >= lastMonth);
    } else if (chartFilter === "custom" && customStart && customEnd) {
      filteredOrders = orders.filter((o) => {
        const d = new Date(o.orderDate);
        return (
          d >= new Date(customStart) && d <= new Date(customEnd + "T23:59:59")
        );
      });
    }
    const grouped = {};
    filteredOrders.forEach((o) => {
      const dateStr = new Date(o.orderDate).toISOString().split("T")[0];
      if (!grouped[dateStr]) grouped[dateStr] = 0;
      grouped[dateStr] += o.totalAmount;
    });
    return Object.keys(grouped)
      .map((date) => ({
        tanggal: date,
        Pendapatan: grouped[date],
      }))
      .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
  };

  const chartData = getChartData();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: "#1e293b",
            padding: "15px",
            border: "1px solid #334155",
            borderRadius: "10px",
            boxShadow: "0 10px 20px rgba(0,0,0,0.5)",
          }}
        >
          <p style={{ margin: "0 0 5px", color: "#94a3b8", fontSize: "12px" }}>
            Tanggal: {label}
          </p>
          <p
            style={{
              margin: 0,
              color: "#a855f7",
              fontWeight: "bold",
              fontSize: "16px",
            }}
          >
            Rp {payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  // --- LOGIKA FILTER DROPDOWN ---
  const filteredProductsForDropdown = products.filter((p) =>
    p.name.toLowerCase().includes(adminSearchQuery.toLowerCase()),
  );

  // --- HANDLER PRODUK ---
  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8080/api/admin/products", newProduct);
      setNewProduct({ name: "", price: "", description: "", stock: "" });
      fetchAdminData();
    } catch (err) {
      alert("Gagal menambah produk");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin hapus produk ini?")) {
      try {
        await axios.delete(`http://localhost:8080/api/admin/products/${id}`);
        if (id.toString() === selectedProductId) setSelectedProductId("");
        fetchAdminData();
      } catch (err) {}
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:8080/api/admin/products/${editingProduct.id}`,
        editingProduct,
      );
      setEditingProduct(null);
      fetchAdminData();
    } catch (err) {
      alert("Gagal mengupdate produk");
    }
  };

  const selectedProductObj = products.find(
    (p) => p.id.toString() === selectedProductId,
  );

  return (
    <div
      className="fade-in"
      style={{
        padding: "40px",
        paddingBottom: "100px",
        backgroundColor: theme.bgApp,
        minHeight: "100vh",
        color: theme.textMain,
        fontFamily: "'Inter', sans-serif",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "40px",
          }}
        >
          <div>
            <h1
              style={{
                color: theme.textMain,
                margin: "0 0 5px 0",
                fontSize: "28px",
                fontWeight: "700",
              }}
            >
              Dashboard
            </h1>
            <p style={{ color: theme.textMuted, margin: 0, fontSize: "14px" }}>
              Measure your application performance and manage inventory.
            </p>
          </div>
          <button
            className="btn-hover"
            onClick={() => {
              localStorage.removeItem("user");
              navigate("/");
            }}
            style={{
              padding: "10px 24px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: theme.accentPurple,
              color: "#fff",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "14px",
              boxShadow: "0 4px 14px rgba(168, 85, 247, 0.4)",
            }}
          >
            Log Out
          </button>
        </div>

        {/* KARTU STATISTIK */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "20px",
            marginBottom: "30px",
          }}
        >
          {[
            {
              title: "Total Users",
              val: stats.totalUsers,
              icon: "👤",
              trend: "+12.5%",
            },
            {
              title: "Registered Products",
              val: stats.totalProducts,
              icon: "📦",
              trend: "+4.1%",
            },
            {
              title: "AI Sessions",
              val: stats.totalChats,
              icon: "🤖",
              trend: "+28.4%",
            },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                backgroundColor: theme.bgCard,
                padding: "24px",
                borderRadius: "16px",
                border: `1px solid ${theme.border}`,
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontSize: "13px",
                    color: theme.textMuted,
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  {s.icon} {s.title}
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    color: theme.accentGreen,
                    backgroundColor: "rgba(16, 185, 129, 0.1)",
                    padding: "2px 6px",
                    borderRadius: "4px",
                  }}
                >
                  {s.trend} ↗
                </span>
              </div>
              <h2
                style={{
                  margin: "15px 0 0",
                  color: theme.textMain,
                  fontSize: "36px",
                  fontWeight: "700",
                }}
              >
                {s.val || 0}
              </h2>
            </div>
          ))}
        </div>

        {/* GRAFIK */}
        <div
          style={{
            backgroundColor: theme.bgCard,
            padding: "30px",
            borderRadius: "16px",
            border: `1px solid ${theme.border}`,
            marginBottom: "30px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "30px",
            }}
          >
            <div>
              <h2
                style={{
                  margin: "0 0 8px",
                  color: theme.textMuted,
                  fontSize: "14px",
                  fontWeight: "normal",
                }}
              >
                Total Revenue
              </h2>
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: "bold",
                    color: theme.textMain,
                  }}
                >
                  Rp{" "}
                  {orders
                    .reduce((acc, curr) => acc + curr.totalAmount, 0)
                    .toLocaleString()}
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    color: theme.accentGreen,
                    backgroundColor: "rgba(16, 185, 129, 0.1)",
                    padding: "2px 6px",
                    borderRadius: "4px",
                  }}
                >
                  24.6% ↗
                </span>
              </div>
            </div>

            <select
              value={chartFilter}
              onChange={(e) => setChartFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgApp,
                color: theme.textMain,
                fontWeight: "500",
                fontSize: "13px",
                outline: "none",
                cursor: "pointer",
              }}
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="custom">Custom Date...</option>
            </select>
          </div>

          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer>
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="colorPendapatan"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={theme.accentPurple}
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor={theme.accentPurple}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={theme.border}
                />
                <XAxis
                  dataKey="tanggal"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: theme.textMuted, fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: theme.textMuted, fontSize: 12 }}
                  dx={-10}
                  tickFormatter={(val) => `Rp ${val / 1000}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Pendapatan"
                  stroke={theme.accentPurple}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorPendapatan)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MANAJEMEN KATALOG DENGAN SEARCH & DROPDOWN */}
        <div
          style={{
            backgroundColor: theme.bgCard,
            padding: "30px",
            borderRadius: "16px",
            border: `1px solid ${theme.border}`,
            marginBottom: "30px",
          }}
        >
          <h2
            style={{
              margin: "0 0 25px",
              color: theme.textMain,
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Inventory Management
          </h2>

          <form
            onSubmit={handleAddProduct}
            style={{ display: "flex", gap: "12px", marginBottom: "30px" }}
          >
            <input
              type="text"
              placeholder="New Product Name"
              required
              value={newProduct.name}
              onChange={(e) =>
                setNewProduct({ ...newProduct, name: e.target.value })
              }
              style={{
                flex: 2,
                padding: "12px 16px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgApp,
                color: theme.textMain,
                outline: "none",
              }}
            />
            <input
              type="number"
              placeholder="Price (Rp)"
              required
              value={newProduct.price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, price: e.target.value })
              }
              style={{
                flex: 1,
                padding: "12px 16px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgApp,
                color: theme.textMain,
                outline: "none",
              }}
            />
            <input
              type="number"
              placeholder="Stock"
              required
              value={newProduct.stock}
              onChange={(e) =>
                setNewProduct({ ...newProduct, stock: e.target.value })
              }
              style={{
                flex: 1,
                padding: "12px 16px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgApp,
                color: theme.textMain,
                outline: "none",
              }}
            />
            <input
              type="text"
              placeholder="Short Description"
              required
              value={newProduct.description}
              onChange={(e) =>
                setNewProduct({ ...newProduct, description: e.target.value })
              }
              style={{
                flex: 2,
                padding: "12px 16px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgApp,
                color: theme.textMain,
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "0 24px",
                backgroundColor: theme.accentBlue,
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              Add Item
            </button>
          </form>

          <hr
            style={{
              border: "none",
              borderTop: `1px solid ${theme.border}`,
              marginBottom: "25px",
            }}
          />

          <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  margin: "0 0 8px",
                  color: theme.textMuted,
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                1. Search Product:
              </p>
              <input
                type="text"
                placeholder="Type name here..."
                value={adminSearchQuery}
                onChange={(e) => {
                  setAdminSearchQuery(e.target.value);
                  setSelectedProductId("");
                }}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bgApp,
                  color: theme.textMain,
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  margin: "0 0 8px",
                  color: theme.textMuted,
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                2. Select from Results:
              </p>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bgApp,
                  color: theme.textMain,
                  boxSizing: "border-box",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="">
                  -- {filteredProductsForDropdown.length} Items Found --
                </option>
                {filteredProductsForDropdown.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Panel Detail & Aksi */}
          {selectedProductObj && (
            <div
              className="fade-in"
              style={{
                backgroundColor: theme.bgApp,
                padding: "20px",
                borderRadius: "12px",
                border: `1px dashed ${theme.accentPurple}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "10px",
              }}
            >
              <div>
                <h4
                  style={{
                    margin: "0 0 8px",
                    color: theme.textMain,
                    fontSize: "16px",
                  }}
                >
                  {selectedProductObj.name}
                </h4>
                <div
                  style={{
                    display: "flex",
                    gap: "15px",
                    fontSize: "13px",
                    alignItems: "center",
                  }}
                >
                  <span style={{ color: theme.textMuted }}>
                    Rp {selectedProductObj.price.toLocaleString()}
                  </span>
                  <span
                    style={{
                      color:
                        selectedProductObj.stock > 0
                          ? theme.accentGreen
                          : theme.accentRed,
                      backgroundColor:
                        selectedProductObj.stock > 0
                          ? "rgba(16, 185, 129, 0.1)"
                          : "rgba(239, 68, 68, 0.1)",
                      padding: "2px 8px",
                      borderRadius: "4px",
                      fontWeight: "600",
                    }}
                  >
                    Stock: {selectedProductObj.stock}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setEditingProduct(selectedProductObj)}
                  style={{
                    padding: "8px 20px",
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                    color: theme.accentBlue,
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(selectedProductObj.id)}
                  style={{
                    padding: "8px 20px",
                    backgroundColor: "rgba(239, 68, 68, 0.1)",
                    color: theme.accentRed,
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIWAYAT TRANSAKSI */}
        <div
          style={{
            backgroundColor: theme.bgCard,
            padding: "30px",
            borderRadius: "16px",
            border: `1px solid ${theme.border}`,
          }}
        >
          <h2
            style={{
              margin: "0 0 25px",
              color: theme.textMain,
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Recent Orders
          </h2>
          {orders.length === 0 ? (
            <p
              style={{
                color: theme.textMuted,
                fontSize: "14px",
                textAlign: "center",
                padding: "20px",
              }}
            >
              No transactions found.
            </p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    borderBottom: `1px solid ${theme.border}`,
                    color: theme.textMuted,
                    fontSize: "12px",
                    textAlign: "left",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  <th style={{ padding: "16px 8px", fontWeight: "600" }}>
                    Date
                  </th>
                  <th style={{ padding: "16px 8px", fontWeight: "600" }}>
                    Patient ID
                  </th>
                  <th style={{ padding: "16px 8px", fontWeight: "600" }}>
                    Details
                  </th>
                  <th
                    style={{
                      padding: "16px 8px",
                      textAlign: "right",
                      fontWeight: "600",
                    }}
                  >
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    style={{ borderBottom: `1px solid ${theme.border}` }}
                  >
                    <td
                      style={{
                        padding: "16px 8px",
                        fontSize: "13px",
                        color: theme.textMuted,
                      }}
                    >
                      {new Date(o.orderDate).toLocaleString("id-ID")}
                    </td>
                    <td
                      style={{
                        padding: "16px 8px",
                        fontWeight: "600",
                        color: theme.textMain,
                        fontSize: "13px",
                      }}
                    >
                      USR-{o.userId}
                    </td>
                    <td
                      style={{
                        padding: "16px 8px",
                        fontSize: "13px",
                        color: theme.textMuted,
                      }}
                    >
                      {o.itemsSummary}
                    </td>
                    <td
                      style={{
                        padding: "16px 8px",
                        textAlign: "right",
                        color: theme.textMain,
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      Rp {o.totalAmount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* MODAL EDIT */}
        {editingProduct && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(4px)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
            }}
          >
            <div
              style={{
                backgroundColor: theme.bgCard,
                padding: "40px",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "500px",
                border: `1px solid ${theme.border}`,
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
              }}
            >
              <h2
                style={{
                  margin: "0 0 25px",
                  color: theme.textMain,
                  fontSize: "20px",
                }}
              >
                Edit Product
              </h2>
              <form
                onSubmit={handleUpdateProduct}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "15px",
                }}
              >
                <input
                  type="text"
                  placeholder="Nama Produk"
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: e.target.value,
                    })
                  }
                  style={{
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: `1px solid ${theme.border}`,
                    backgroundColor: theme.bgApp,
                    color: theme.textMain,
                    outline: "none",
                  }}
                />
                <input
                  type="number"
                  placeholder="Harga"
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      price: e.target.value,
                    })
                  }
                  style={{
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: `1px solid ${theme.border}`,
                    backgroundColor: theme.bgApp,
                    color: theme.textMain,
                    outline: "none",
                  }}
                />
                <input
                  type="number"
                  placeholder="Stok"
                  value={editingProduct.stock}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      stock: e.target.value,
                    })
                  }
                  style={{
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: `1px solid ${theme.border}`,
                    backgroundColor: theme.bgApp,
                    color: theme.textMain,
                    outline: "none",
                  }}
                />
                <textarea
                  placeholder="Deskripsi Produk"
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  style={{
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: `1px solid ${theme.border}`,
                    backgroundColor: theme.bgApp,
                    color: theme.textMain,
                    outline: "none",
                    minHeight: "100px",
                    fontFamily: "inherit",
                    resize: "vertical",
                  }}
                />
                <div
                  style={{ display: "flex", gap: "12px", marginTop: "15px" }}
                >
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    style={{
                      flex: 1,
                      padding: "14px",
                      border: `1px solid ${theme.border}`,
                      backgroundColor: "transparent",
                      color: theme.textMain,
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "600",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: "14px",
                      backgroundColor: theme.accentBlue,
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "600",
                    }}
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;

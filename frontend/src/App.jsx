import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Utils
import injectStyles from "./utils/injectStyles";

// Pages
import RoleSelectionPage from "./pages/RoleSelectionPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ChatPage from "./pages/ChatPage";
import AdminPanel from "./pages/AdminPanel";
import ShopPage from "./pages/ShopPage"; // <--- 1. PASTIKAN INI ADA

export default function App() {
  return (
    <>
      {injectStyles()}
      <Router>
        <Routes>
          <Route path="/" element={<RoleSelectionPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/shop" element={<ShopPage />} />{" "}
        </Routes>
      </Router>
    </>
  );
}

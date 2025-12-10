// src/App.jsx
import { Link, Route, Routes } from "react-router-dom";
import UploadPage from "./pages/UploadPage.jsx";
import VerifyPage from "./pages/VerifyPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";

export default function App() {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", minHeight: "100vh" }}>
      <header
        style={{
          padding: "1rem",
          borderBottom: "1px solid #ddd",
          marginBottom: "1rem",
        }}
      >
        <h1>Government Document Verification</h1>
        <nav style={{ marginTop: "0.5rem" }}>
          <Link to="/" style={{ marginRight: "1rem" }}>
            Citizen Upload
          </Link>
          <Link to="/verify" style={{ marginRight: "1rem" }}>
            Police Verification
          </Link>
          <Link to="/admin">NADRA Admin</Link>
        </nav>
      </header>

      <main style={{ padding: "1rem", maxWidth: "800px", margin: "0 auto" }}>
        <Routes>
          <Route path="/" element={<UploadPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}


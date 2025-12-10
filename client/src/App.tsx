import { NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import UploadDocument from "./pages/UploadDocument";
import MyDocuments from "./pages/MyDocuments";
import DocumentDetails from "./pages/DocumentDetails";
import "./App.css";

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Hyperledger Fabric + IPFS</p>
          <h1>Government Document Verification</h1>
        </div>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/upload">Upload Document</NavLink>
          <NavLink to="/documents">My Documents</NavLink>
          <NavLink to="/documents/details">Document Lookup</NavLink>
        </nav>
      </header>

      <main className="app-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/upload" element={<UploadDocument />} />
          <Route path="/documents" element={<MyDocuments />} />
          <Route path="/documents/details" element={<DocumentDetails />} />
          <Route path="/documents/:docId" element={<DocumentDetails />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

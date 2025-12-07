import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import WaferListPage from './pages/WaferListPage';
import WaferDetailPage from './pages/WaferDetailPage';
import UploadPage from './pages/UploadPage';

const Navigation = () => {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  const linkStyle = (path) => ({
    padding: '10px 20px',
    textDecoration: 'none',
    color: isActive(path) ? '#3b82f6' : '#6b7280',
    fontWeight: isActive(path) ? '600' : '500',
    borderBottom: isActive(path) ? '2px solid #3b82f6' : '2px solid transparent',
    transition: 'all 0.2s'
  });
  
  return (
    <nav style={{ 
      background: 'white', 
      borderBottom: '1px solid #e5e7eb',
      padding: '0 24px',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '32px' }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', padding: '16px 0' }}>
          Wafer Defect Dashboard
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to="/" style={linkStyle('/')}>Dashboard</Link>
          <Link to="/wafers" style={linkStyle('/wafers')}>Wafers</Link>
          <Link to="/upload" style={linkStyle('/upload')}>Upload</Link>
        </div>
      </div>
    </nav>
  );
};

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
        <Navigation />
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/wafers" element={<WaferListPage />} />
          <Route path="/wafer/:waferId" element={<WaferDetailPage />} />
          <Route path="/upload" element={<UploadPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

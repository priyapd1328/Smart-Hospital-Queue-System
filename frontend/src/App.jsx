import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';

// Pages
import DoctorDashboard from './pages/DoctorDashboard';
import WaitingRoom from './pages/WaitingRoom';
import ReceptionistDashboard from './pages/ReceptionistDashboard';
import BookingPage from './pages/BookingPage'; // Import the new Live Booking Page

function AppContent({ isLoggedIn, setIsLoggedIn, handleLogin, email, setEmail, password, setPassword }) {
  const location = useLocation();
  const isWaitingRoom = location.pathname === '/waiting-room';

  return (
    <div className="App">
      {!isWaitingRoom && (
        <nav style={{ padding: '15px 40px', background: '#1e293b', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '1.4rem', color: '#38bdf8' }}>🏥 CareQueue</span>
            
            {/* Public Link - Points to the Token Generation/Booking page */}
            <Link to="/checkin" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 'bold' }}>🎟️ Get Token</Link>
            
            {isLoggedIn && (
              <>
                <Link to="/reception" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>📋 Receptionist Desk</Link>
                <Link to="/doctor" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>👨‍⚕️ Doctor Panel</Link>
              </>
            )}
            
            <Link to="/waiting-room" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>📺 Public Waiting Room</Link>
          </div>
          <div>
            {isLoggedIn ? (
              <button onClick={() => setIsLoggedIn(false)} style={{ padding: '10px 20px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Logout</button>
            ) : (
              <Link to="/" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem' }}>Staff Login</Link>
            )}
          </div>
        </nav>
      )}

      <Routes>
        {/* Updated: /checkin now renders the live BookingPage */}
        <Route path="/checkin" element={<BookingPage />} />
        
        {/* Added: Alias for /booking so it's no longer blank */}
        <Route path="/booking" element={<BookingPage />} />
        
        <Route path="/waiting-room" element={<WaitingRoom />} />

        {/* Protected Staff Routes */}
        <Route path="/reception" element={isLoggedIn ? <ReceptionistDashboard /> : <Navigate to="/" />} />
        <Route path="/doctor" element={isLoggedIn ? <DoctorDashboard /> : <Navigate to="/" />} />

        {/* Login Page Logic */}
        <Route path="/" element={!isLoggedIn ? (
          <div style={{ height: 'calc(100vh - 65px)', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' }}>
            <div style={{ padding: '40px', width: '90%', maxWidth: '400px', background: 'white', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
              <h2 style={{ textAlign: 'center', marginBottom: '25px', color: '#1e293b' }}>Staff Login</h2>
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: '#64748b' }}>Email Address</label>
                  <input type="email" placeholder="staff@hospital.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }} required />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: '#64748b' }}>Password</label>
                  <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }} required />
                </div>
                <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Enter Dashboard</button>
              </form>
            </div>
          </div>
        ) : <Navigate to="/doctor" />} />
      </Routes>
    </div>
  );
}

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // Ensure backend is running on 5000
      await axios.post('http://localhost:5000/api/auth/login', { email, password });
      setIsLoggedIn(true);
    } catch (error) {
      alert("Login Failed: Please check your email and password.");
    }
  };

  return (
    <Router>
      <AppContent 
        isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} 
        handleLogin={handleLogin} email={email} setEmail={setEmail} 
        password={password} setPassword={setPassword} 
      />
    </Router>
  );
}

export default App;
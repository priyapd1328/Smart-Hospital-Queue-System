import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { toast, Toaster } from 'react-hot-toast';

const socket = io('http://localhost:5000');

function BookingPage() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [date, setDate] = useState('');
  const [token, setToken] = useState(null);
  const [patientName, setPatientName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  // 1. ADDED STATE HERE (Inside the function)
  const [isEmergency, setIsEmergency] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/doctors/all');
        setDoctors(res.data);
      } catch (err) {
        console.error("Error fetching doctors", err);
      }
    };
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (token) {
      socket.emit('join_token_room', token);

      socket.on('queue_update', (data) => {
        toast.custom((t) => (
          <div
            className={`${t.visible ? 'animate-enter' : 'animate-leave'}`}
            style={{
              maxWidth: '350px',
              width: '100%',
              backgroundColor: '#f0fdf4',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
              borderRadius: '18px',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              border: '2px solid #22c55e',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              position: 'relative'
            }}
          >
            <button 
                onClick={() => toast.dismiss(t.id)}
                style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#166534', fontWeight: 'bold' }}>
                ✕
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#166534', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                ✅ Queue Update • Now
              </span>
            </div>
            <div style={{ fontWeight: '700', fontSize: '15px', color: '#14532d' }}>
              Your Token Status
            </div>
            <div style={{ fontSize: '14px', color: '#166534', lineHeight: '1.4', marginTop: '2px', paddingRight: '15px' }}>
              {data.message}
            </div>
          </div>
        ), { duration: 60000 });
      });

      socket.on('global_notification', (message) => {
        toast.custom((t) => (
          <div
            className={`${t.visible ? 'animate-enter' : 'animate-leave'}`}
            style={{
              maxWidth: '350px',
              width: '100%',
              backgroundColor: '#fff',
              boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
              borderRadius: '18px',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid #e2e8f0',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              position: 'relative'
            }}
          >
            <button 
                onClick={() => toast.dismiss(t.id)}
                style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontWeight: 'bold' }}>
                ✕
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                💬 Messages • Now
              </span>
            </div>
            <div style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>
              Hospital Priority Alert
            </div>
            <div style={{ fontSize: '14px', color: '#334155', lineHeight: '1.4', marginTop: '2px', paddingRight: '15px' }}>
              {message}
            </div>
          </div>
        ), { duration: 60000 });
      });
    }

    return () => {
      socket.off('queue_update');
      socket.off('global_notification');
    };
  }, [token]);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/appointments/register', {
        patient_name: patientName,
        phone_number: phoneNumber,
        // 2. UPDATED LOGIC: Sends "EMERGENCY" if box is checked
        visit_reason: isEmergency ? "EMERGENCY" : "General Consultation", 
        doctor_id: selectedDoctor,
        appointment_date: date,
        is_emergency: isEmergency // 🚨 Added field for backend
      });
      
      setToken(res.data.token_number);
      toast.success(`Success! Token #${res.data.token_number} issued.`);
    } catch (err) {
      toast.error("Booking failed. Try again.");
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '500px', margin: '40px auto' }}>
      <Toaster position="top-center" />
      
      <h2 style={{ textAlign: 'center', color: '#1e293b', marginBottom: '25px' }}>📅 Patient Registration</h2>
      
      {token ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          background: '#f0fdf4', 
          borderRadius: '24px', 
          border: '2px solid #bbf7d0',
          boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
        }}>
          <h3 style={{ color: '#166534', margin: 0 }}>Confirmed!</h3>
          <p style={{ color: '#4b5563' }}>Your Token Number:</p>
          <h1 style={{ fontSize: '100px', color: '#15803d', margin: '10px 0', fontWeight: '800' }}>{token}</h1>
          <div style={{ background: '#fff', padding: '15px', borderRadius: '12px', border: '1px solid #bbf7d0', fontSize: '14px', color: '#166534' }}>
            <strong>Live Updates Enabled:</strong> Notifications will stay on screen for 1 minute unless dismissed.
          </div>
        </div>
      ) : (
        <form onSubmit={handleBook} style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0,0,0,0.08)' }}>
          
          <label style={labelStyle}>Patient Full Name:</label>
          <input type="text" placeholder="John Doe" value={patientName} onChange={(e) => setPatientName(e.target.value)} style={inputStyle} required />

          <label style={labelStyle}>Phone Number (For Updates):</label>
          <input type="tel" placeholder="9876543210" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} style={inputStyle} required />

          <label style={labelStyle}>Select Doctor:</label>
          <select onChange={(e) => setSelectedDoctor(e.target.value)} style={inputStyle} required>
            <option value="">-- Choose a Doctor --</option>
            {doctors.map(doc => <option key={doc.id} value={doc.id}>{doc.name} ({doc.department})</option>)}
          </select>

          <label style={labelStyle}>Preferred Visit Date:</label>
          <input type="date" onChange={(e) => setDate(e.target.value)} style={inputStyle} required />

          {/* 3. ADDED THE EMERGENCY BOX HERE (Before the button) */}
          <div style={{ 
              margin: '20px 0', 
              padding: '10px', 
              border: '1px solid #e2e8f0', 
              borderRadius: '10px',
              backgroundColor: isEmergency ? '#fff1f2' : 'transparent',
              transition: 'all 0.3s'
          }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                  <input 
                      type="checkbox" 
                      checked={isEmergency} 
                      onChange={(e) => setIsEmergency(e.target.checked)} 
                      style={{ width: '20px', height: '20px' }}
                  />
                  <span style={{ fontWeight: 'bold', color: isEmergency ? '#be123c' : '#475569' }}>
                      {isEmergency ? '🚨 THIS IS AN EMERGENCY' : 'Mark as Emergency?'}
                  </span>
              </label>
          </div>

          <button type="submit" style={buttonStyle}>Register & Get Token</button>
        </form>
      )}
    </div>
  );
}

const labelStyle = { fontWeight: '600', display: 'block', marginBottom: '6px', marginTop: '15px', color: '#475569', fontSize: '14px' };
const inputStyle = { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontSize: '15px', outlineColor: '#3b82f6' };
const buttonStyle = { width: '100%', padding: '16px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginTop: '10px', transition: 'all 0.2s' };

export default BookingPage;
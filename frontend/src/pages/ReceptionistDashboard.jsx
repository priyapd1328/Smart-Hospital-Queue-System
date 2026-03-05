import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, UserCheck, ClipboardList, X } from 'lucide-react';

function ReceptionistDashboard() {
  const [queue, setQueue] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [extraData, setExtraData] = useState({ address: '', dob: '', gender: 'Male' });

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      // Fetching queue for Doctor 1
      const res = await axios.get('http://localhost:5000/api/appointments/doctor-queue/1');
      setQueue(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const handleFinalize = async () => {
    try {
      // 1. Update permanent patient details
      await axios.put('http://localhost:5000/api/appointments/finalize-registration', {
        phone_number: selectedPatient.phone_number,
        ...extraData
      });

      // 2. Update appointment status to 'arrived' (optional but professional)
      await axios.put('http://localhost:5000/api/appointments/update-status', {
        appointment_id: selectedPatient.id,
        status: 'arrived'
      });

      alert("Check-in Complete! Patient is now ready for the doctor.");
      setSelectedPatient(null);
      fetchQueue();
    } catch (err) {
      alert("Error finalizing: " + err.message);
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>📋 Receptionist Check-in Desk</h2>
        <button onClick={fetchQueue} style={{ padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>Refresh Queue</button>
      </div>

      <div style={{ background: 'white', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginTop: '20px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
              <th style={{ padding: '15px' }}>Token</th>
              <th>Patient Name</th>
              <th>Phone Number</th>
              <th>Reason</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '15px', fontWeight: 'bold', color: '#3b82f6' }}>#{p.token_number}</td>
                <td style={{ fontWeight: '500' }}>{p.patient_name}</td>
                <td>{p.phone_number}</td>
                <td><span style={{ fontSize: '0.85rem', background: '#e0f2fe', padding: '4px 8px', borderRadius: '5px' }}>{p.visit_reason}</span></td>
                <td>
                  <button 
                    onClick={() => setSelectedPatient(p)}
                    style={{ padding: '8px 12px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                  >
                    <UserCheck size={16} /> Check-in
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL OVERLAY */}
      {selectedPatient && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', width: '450px', boxShadow: '0 20px 25px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ margin: 0 }}>Formal Registration</h3>
              <X style={{ cursor: 'pointer' }} onClick={() => setSelectedPatient(null)} />
            </div>
            
            <p style={{ marginBottom: '20px', color: '#64748b' }}>Collecting formal details for <b>{selectedPatient.patient_name}</b></p>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>Address</label>
              <textarea 
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} 
                rows="3"
                onChange={(e) => setExtraData({...extraData, address: e.target.value})}
              ></textarea>
            </div>

            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>DOB</label>
                <input 
                  type="date" 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} 
                  onChange={(e) => setExtraData({...extraData, dob: e.target.value})}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>Gender</label>
                <select 
                   style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                   onChange={(e) => setExtraData({...extraData, gender: e.target.value})}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleFinalize}
              style={{ width: '100%', padding: '14px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Complete Check-in & Confirm Arrival
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReceptionistDashboard;
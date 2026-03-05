import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, CheckCircle, Clock, PlayCircle, LogOut, RefreshCw, AlertCircle, Megaphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client'; 
import { toast, Toaster } from 'react-hot-toast'; 

// Connect to backend
const socket = io('http://localhost:5000');

function DoctorDashboard() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const doctorId = 1; 

  const fetchQueue = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/appointments/doctor-queue/${doctorId}`);
      setQueue(res.data);
    } catch (err) {
      console.error("Error fetching queue", err);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 5000);
    
    socket.on('connect', () => console.log("Connected to Socket Server"));

    return () => {
      clearInterval(interval);
      socket.off('connect');
    };
  }, []);

  const handleNotifyDelay = () => {
    const delayMsg = "Dr. Aris is currently attending an emergency. Please expect a 15-20 minute delay.";
    socket.emit('doctor_delay', { msg: delayMsg }); 
    
    toast.error("Delay notification sent to all patients!", { 
      icon: '📢',
      style: { borderRadius: '10px', background: '#333', color: '#fff' }
    });
  };

  const activePatient = queue.find(p => p.status === 'called');
  const isDoctorBusy = !!activePatient;

  const handleStatusUpdate = async (appointmentId, newStatus, patientName, token) => {
    setLoading(true);
    try {
      await axios.put('http://localhost:5000/api/appointments/update-status', {
        appointment_id: appointmentId,
        status: newStatus
      });

      if (newStatus === 'called') {
        // --- NEW: Trigger Predictive Queue Notifications ---
        // This notifies the current patient AND the next 2 in line via server.js
        socket.emit('call_next', token);

        // Voice announcement for the room
        const speech = new SpeechSynthesisUtterance(`Now calling token number ${token}, ${patientName}`);
        window.speechSynthesis.speak(speech);
        toast.success(`Calling Token #${token}`, { icon: '📞' });
      } else if (newStatus === 'completed') {
        toast.success("Consultation Finished", { icon: '✅' });
      }

      fetchQueue(); 
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
    window.location.reload(); 
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'called': return { bg: '#dcfce7', text: '#166534' };
      case 'arrived': return { bg: '#e0f2fe', text: '#0369a1' };
      default: return { bg: '#fef3c7', text: '#92400e' };
    }
  };

  return (
    <div style={{ padding: '40px', width: '100%', minHeight: '100vh', backgroundColor: '#f8fafc', boxSizing: 'border-box' }}>
      <Toaster position="top-right" />
      
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: '#1e293b' }}>
          👨‍⚕️ Dr. Aris Control Panel
        </h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={handleNotifyDelay} 
            style={{ 
              display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', 
              borderRadius: '8px', cursor: 'pointer', border: 'none', 
              background: '#f59e0b', color: 'white', fontWeight: 'bold',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
            <Megaphone size={18} /> Notify Delay
          </button>

          <button onClick={fetchQueue} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', border: '1px solid #cbd5e1', background: 'white' }}>
            <RefreshCw size={18} /> Refresh
          </button>
          
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', backgroundColor: '#ef4444', color: 'white', border: 'none', fontWeight: 'bold' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        {/* Statistics Cards */}
        <div style={cardStyle('#3b82f6')}>
          <div style={cardLabelStyle}><Users size={20} /> <strong>Total Queue</strong></div>
          <div style={cardValueStyle}>{queue.length}</div>
        </div>

        <div style={cardStyle('#ef4444')}>
          <div style={cardLabelStyle}><AlertCircle size={20} color="#ef4444" /> <strong>Emergencies</strong></div>
          <div style={{...cardValueStyle, color: '#ef4444'}}>
            {queue.filter(p => p.visit_reason === 'Emergency / Acute Pain').length}
          </div>
        </div>

        <div style={cardStyle('#10b981')}>
          <div style={cardLabelStyle}><CheckCircle size={20} /> <strong>Active Token</strong></div>
          <div style={{...cardValueStyle, color: '#10b981'}}>
            {activePatient ? `#${activePatient.token_number}` : 'Ready'}
          </div>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '15px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={thStyle}>Token</th>
              <th style={{...thStyle, textAlign: 'left'}}>Patient Name</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {queue.length > 0 ? queue.map((patient) => {
              const styles = getStatusStyle(patient.status);
              const isEmergency = patient.visit_reason === 'Emergency / Acute Pain';
              const isBeingCalled = patient.status === 'called';

              return (
                <tr key={patient.id} style={{ 
                  borderTop: '1px solid #e2e8f0', 
                  backgroundColor: isEmergency ? '#fff1f2' : 'transparent',
                  opacity: (isDoctorBusy && !isBeingCalled) ? 0.7 : 1, 
                  transition: 'all 0.3s ease'
                }}>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: isEmergency ? '#be123c' : '#1e293b' }}>
                      #{patient.token_number}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: '1.1rem', fontWeight: isEmergency ? 'bold' : '500' }}>{patient.patient_name}</div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ 
                      padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold',
                      backgroundColor: styles.bg, color: styles.text, textTransform: 'uppercase'
                    }}>
                      {patient.status}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {(patient.status === 'pending' || patient.status === 'arrived') ? (
                      <button 
                        onClick={() => handleStatusUpdate(patient.id, 'called', patient.patient_name, patient.token_number)}
                        disabled={loading || isDoctorBusy} 
                        style={isDoctorBusy ? disabledBtnStyle : (isEmergency ? emergencyBtnStyle : callBtnStyle)}>
                        <PlayCircle size={18} /> Call
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleStatusUpdate(patient.id, 'completed')}
                        disabled={loading}
                        style={finishBtnStyle}>
                        ✅ Finish
                      </button>
                    )}
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan="4" style={{ padding: '80px', textAlign: 'center', color: '#64748b' }}>No patients in queue.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Sub-styles for cleaner code
const cardStyle = (color) => ({ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderLeft: `6px solid ${color}` });
const cardLabelStyle = { display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b' };
const cardValueStyle = { fontSize: '32px', fontWeight: 'bold', marginTop: '10px' };
const thStyle = { padding: '20px', textAlign: 'center', color: '#475569', fontWeight: '600' };
const tdStyle = { padding: '15px', textAlign: 'center' };
const callBtnStyle = { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', margin: '0 auto', fontWeight: 'bold' };
const emergencyBtnStyle = { ...callBtnStyle, backgroundColor: '#ef4444' };
const disabledBtnStyle = { ...callBtnStyle, backgroundColor: '#cbd5e1', cursor: 'not-allowed' };
const finishBtnStyle = { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' };

export default DoctorDashboard;
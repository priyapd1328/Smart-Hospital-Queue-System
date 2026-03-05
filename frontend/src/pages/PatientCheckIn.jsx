import React, { useState } from 'react';
import axios from 'axios';
import { UserPlus, Ticket, Clock, Loader2, Phone, ClipboardList } from 'lucide-react';

function PatientCheckIn() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    reason: 'General Consultation'
  });
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);

  const reasons = [
    "General Consultation",
    "Follow-up Visit",
    "Emergency / Acute Pain",
    "Report Review",
    "Vaccination"
  ];

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Sending the complete data required by your updated backend routes
      const res = await axios.post('http://localhost:5000/api/appointments/register', {
        patient_name: formData.name,
        phone_number: formData.phone,
        visit_reason: formData.reason,
        doctor_id: 1 // Defaulted to Doctor 1 for now
      });
      setToken(res.data.token_number);
    } catch (err) {
      console.error("Registration Error:", err.response || err); 
      alert("Registration failed: " + (err.response?.data?.message || "Check your connection"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '40px auto' }}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        .form-group { margin-bottom: 20px; }
        label { display: block; margin-bottom: 8px; font-weight: 600; color: #475569; font-size: 0.9rem; }
        input, select { width: 100%; padding: 12px; border-radius: 10px; border: 2px solid #e2e8f0; font-size: 1rem; outline: none; box-sizing: border-box; transition: border-color 0.2s; }
        input:focus, select:focus { border-color: #3b82f6; }
      `}</style>

      {!token ? (
        <div style={{ background: 'white', padding: '40px', borderRadius: '20px', boxShadow: '0 15px 35px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' }}>
          <div style={{ textAlign: 'center', marginBottom: '25px' }}>
            <div style={{ display: 'inline-flex', padding: '12px', background: '#eff6ff', borderRadius: '50%', marginBottom: '15px' }}>
              <UserPlus color="#3b82f6" size={32} />
            </div>
            <h2 style={{ margin: '0', color: '#1e293b', fontSize: '1.8rem' }}>Patient Registration</h2>
            <p style={{ color: '#64748b', marginTop: '8px' }}>Secure your spot in the queue remotely.</p>
          </div>
          
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                placeholder="Enter patient name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label><Phone size={14} style={{ marginRight: '5px' }} /> Mobile Number</label>
              <input 
                type="tel" 
                placeholder="Ex: 9876543210"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required 
              />
            </div>

            <div className="form-group" style={{ marginBottom: '25px' }}>
              <label><ClipboardList size={14} style={{ marginRight: '5px' }} /> Reason for Visit</label>
              <select 
                value={formData.reason}
                onChange={(e) => setFormData({...formData, reason: e.target.value})}
              >
                {reasons.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              style={{ width: '100%', padding: '16px', background: loading ? '#94a3b8' : '#3b82f6', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '1.1rem', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : null}
              {loading ? 'Processing...' : 'Register & Get Token'}
            </button>
          </form>
        </div>
      ) : (
        /* SUCCESS TICKET VIEW */
        <div style={{ background: 'white', padding: '40px', borderRadius: '24px', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', border: '2px solid #10b981' }}>
          <div style={{ display: 'inline-flex', padding: '15px', background: '#dcfce7', borderRadius: '50%', marginBottom: '20px' }}>
            <Ticket size={40} color="#10b981" />
          </div>
          <h2 style={{ color: '#064e3b', margin: '0 0 10px 0' }}>Registration Confirmed</h2>
          <p style={{ color: '#374151', fontSize: '1.1rem' }}>Welcome, <strong>{formData.name}</strong>.</p>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>A confirmation has been logged for <strong>{formData.phone}</strong></p>
          
          <hr style={{ margin: '25px 0', border: 'none', borderTop: '1px dashed #cbd5e1' }} />
          
          <p style={{ color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.8rem', fontWeight: 'bold' }}>Your Priority Token</p>
          <div style={{ fontSize: '82px', fontWeight: '900', color: '#10b981', lineHeight: '1' }}>#{token}</div>
          
          <div style={{ marginTop: '30px', padding: '15px', background: '#f8fafc', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
            <Clock size={18} color="#64748b" />
            <p style={{ color: '#475569', margin: 0, fontSize: '0.9rem' }}>
              ETA: Please arrive at the clinic when token <strong>#{token - 2 > 0 ? token - 2 : 1}</strong> is called.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientCheckIn;
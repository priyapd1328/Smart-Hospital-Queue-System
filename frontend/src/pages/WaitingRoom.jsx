import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Megaphone, Users } from 'lucide-react';

function WaitingRoom() {
  const [currentPatient, setCurrentPatient] = useState(null);
  const [upcomingQueue, setUpcomingQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQueueData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/appointments/doctor-queue/1');
      
      // 1. Find the one being called
      const active = res.data.find(p => p.status === 'called');
      setCurrentPatient(active);

      // 2. Filter the rest who are still 'pending' for the sidebar
      const waiting = res.data.filter(p => p.status === 'pending');
      setUpcomingQueue(waiting.slice(0, 3)); // Show only next 3
    } catch (err) {
      console.error("Error fetching waiting room data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueData();
    const interval = setInterval(fetchQueueData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', color: 'white', display: 'flex', fontFamily: 'sans-serif' }}>
      
      {/* LEFT SIDE: MAIN DISPLAY */}
      <div style={{ flex: 3, padding: '60px', borderRight: '2px solid #1e293b', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
          <Megaphone size={60} color="#3b82f6" className="animate-pulse" />
          <h1 style={{ fontSize: '4rem', margin: 0, color: '#3b82f6', letterSpacing: '2px' }}>NOW CALLING</h1>
        </div>

        {currentPatient ? (
          <div>
            <div style={{ fontSize: '18rem', fontWeight: '900', color: '#60a5fa', lineHeight: '1', textShadow: '0 0 60px rgba(59, 130, 246, 0.4)' }}>
              #{currentPatient.token_number}
            </div>
            <h2 style={{ fontSize: '4rem', color: '#f8fafc', marginTop: '20px' }}>
              {currentPatient.patient_name}
            </h2>
            <div style={{ marginTop: '40px', padding: '20px', background: '#1e293b', borderRadius: '15px', display: 'inline-block' }}>
              <p style={{ fontSize: '1.5rem', color: '#94a3b8', margin: 0 }}>Please proceed to <strong>Cabin 1</strong></p>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: '150px' }}>
            <h2 style={{ fontSize: '2.5rem', color: '#475569' }}>Please wait for the next call...</h2>
          </div>
        )}
      </div>

      {/* RIGHT SIDE: UPCOMING QUEUE */}
      <div style={{ flex: 1, backgroundColor: '#1e293b', padding: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
          <Users color="#60a5fa" />
          <h3 style={{ fontSize: '1.5rem', margin: 0 }}>Upcoming</h3>
        </div>

        {upcomingQueue.length > 0 ? (
          upcomingQueue.map((patient) => (
            <div key={patient.id} style={{ 
              background: '#334155', 
              padding: '20px', 
              borderRadius: '12px', 
              marginBottom: '15px',
              borderLeft: '5px solid #3b82f6'
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>#{patient.token_number}</div>
              <div style={{ color: '#94a3b8' }}>{patient.patient_name}</div>
            </div>
          ))
        ) : (
          <p style={{ color: '#475569' }}>Queue is empty</p>
        )}
      </div>

      {/* Add Animation Styles */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}</style>
    </div>
  );
}

export default WaitingRoom;
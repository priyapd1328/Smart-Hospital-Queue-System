import React, { useEffect, useState } from 'react';
import axios from 'axios';

const PatientLiveView = () => {
    const [liveData, setLiveData] = useState([]);

    const fetchLiveQueue = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/appointments/live');
            setLiveData(res.data);
        } catch (err) {
            console.error("Error fetching live view", err);
        }
    };

    useEffect(() => {
        fetchLiveQueue();
        const interval = setInterval(fetchLiveQueue, 3000); // Refresh every 3 seconds
        return () => clearInterval(interval);
    }, []);

    return (
        <div style={{ padding: '50px', textAlign: 'center', backgroundColor: '#eef2f3', minHeight: '100vh' }}>
            <h1 style={{ fontSize: '3rem', color: '#333' }}>🏥 Current Token Status</h1>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '30px', marginTop: '40px' }}>
                {liveData.length > 0 ? liveData.map((item, index) => (
                    <div key={index} style={{ backgroundColor: 'white', padding: '40px', borderRadius: '20px', boxShadow: '0 10px 20px rgba(0,0,0,0.1)', minWidth: '300px' }}>
                        <h2 style={{ color: '#007bff' }}>{item.department}</h2>
                        <div style={{ fontSize: '100px', fontWeight: 'bold', color: '#28a745', margin: '20px 0' }}>
                            {item.token_number}
                        </div>
                        <h3>Now Calling: {item.patient_name}</h3>
                    </div>
                )) : (
                    <div style={{ padding: '40px', backgroundColor: 'white', borderRadius: '20px' }}>
                        <h2>Please wait for the next token...</h2>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientLiveView;
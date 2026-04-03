import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, query, orderBy, onSnapshot } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDARjmZ1o62ws0Qf7S0u84ord3RwAinyKw",
  authDomain: "ecotrek-51819.firebaseapp.com",
  projectId: "ecotrek-51819",
  storageBucket: "ecotrek-51819.firebasestorage.app",
  messagingSenderId: "865179938079",
  appId: "1:865179938079:web:ce06fced2aa5dd0cc5542a",
  measurementId: "G-64EEX89RLJ"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const Camera = () => {
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let violationsData = [];
        let emergencyData = [];

        const updateState = () => {
            // Combine both arrays and sort by timestamp (newest first)
            const combined = [...violationsData, ...emergencyData].sort((a, b) => {
                const timeA = a.timestamp?.toMillis ? a.timestamp.toMillis() : (a.createdAt?.toMillis ? a.createdAt.toMillis() : 0);
                const timeB = b.timestamp?.toMillis ? b.timestamp.toMillis() : (b.createdAt?.toMillis ? b.createdAt.toMillis() : 0);
                return timeB - timeA;
            });
            setIncidents(combined);
            setLoading(false);
        };

        // 1. Listen to Violations (Red Zone Entries)
        const qViolations = query(collection(db, 'violations'), orderBy('timestamp', 'desc'));
        const unsubViolations = onSnapshot(qViolations, (snapshot) => {
            violationsData = snapshot.docs.map(doc => ({
                id: doc.id,
                category: 'Violation',
                icon: 'fa-solid fa-circle-exclamation',
                color: '#D9A648', // Warning Yellow
                ...doc.data()
            }));
            updateState();
        });

        // 2. Listen to Emergency Logs (Falls/Accidents)
        const qEmergency = query(collection(db, 'emergency_logs'), orderBy('createdAt', 'desc'));
        const unsubEmergency = onSnapshot(qEmergency, (snapshot) => {
            emergencyData = snapshot.docs.map(doc => ({
                id: doc.id,
                category: 'Emergency',
                icon: 'fa-solid fa-truck-medical',
                color: '#C85A54', // Danger Red
                ...doc.data()
            }));
            updateState();
        });

        return () => {
            unsubViolations();
            unsubEmergency();
        };
    }, []);

    return (
        <div className="alert-page">
            <style>{`
                .incident-card {
                    display: flex; align-items: center; gap: 20px;
                    padding: 20px; margin-bottom: 15px; border-radius: 15px;
                    background: white; border: 1px solid #f0f0f0;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.02); transition: 0.3s;
                }
                .incident-card:hover { transform: scale(1.01); }
                .icon-box {
                    width: 50px; height: 50px; border-radius: 12px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 1.4rem; color: white;
                }
                .details h4 { margin: 0; color: #2C3E25; text-transform: uppercase; font-size: 0.8rem; letter-spacing: 1px; }
                .details h3 { margin: 2px 0; font-size: 1.1rem; }
                .details p { margin: 0; opacity: 0.7; font-size: 0.9rem; }
                .time-stamp { margin-left: auto; font-size: 0.8rem; opacity: 0.5; font-weight: 600; }
                .badge { padding: 4px 8px; border-radius: 6px; font-size: 0.7rem; color: white; margin-left: 10px; }
            `}</style>

            <h2 style={{ marginBottom: '25px', color: '#2C3E25' }}>Live <span style={{color: '#698C5A'}}>Security Logs</span></h2>

            {loading ? (
                <p>Syncing with Firebase...</p>
            ) : incidents.length > 0 ? (
                incidents.map((item) => (
                    <div key={item.id} className="incident-card" style={{ borderLeft: `6px solid ${item.color}` }}>
                        <div className="icon-box" style={{ backgroundColor: item.color }}>
                            <i className={item.icon}></i>
                        </div>
                        <div className="details">
                            <h4>{item.category} {item.type && <span className="badge" style={{backgroundColor: item.color}}>{item.type}</span>}</h4>
                            <h3>{item.name || "Unknown User"}</h3>
                            <p>
                                {item.category === 'Violation' 
                                    ? `Red Zone Entry at ${item.latitude?.toFixed(4)}, ${item.longitude?.toFixed(4)}`
                                    : `Emergency detected: ${item.intensity || 'High'} intensity impact`}
                            </p>
                        </div>
                        <div className="time-stamp">
                            {(item.timestamp || item.createdAt)?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                ))
            ) : (
                <div className="glass-card" style={{ padding: '50px', textAlign: 'center', opacity: 0.6 }}>
                    <i className="fa-solid fa-clipboard-check" style={{ fontSize: '3rem', marginBottom: '10px' }}></i>
                    <p>No violations or emergencies logged.</p>
                </div>
            )}
        </div>
    );
};

export default Camera;
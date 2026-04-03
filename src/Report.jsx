import React, { useState, useEffect } from 'react';
import { db } from './firebase'; 
import { collection, onSnapshot, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import './Report.css';
function Report() {
  const [reports, setReports] = useState([]); 
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [connError, setConnError] = useState(null);

  useEffect(() => {
    let unsubscribe;
    try {
      const reportsCollection = collection(db, "reports");
      // Using query & orderBy is the best practice for sorting in Firebase
      const q = query(reportsCollection, orderBy("createdAt", "desc"));
      
      unsubscribe = onSnapshot(q, (snapshot) => {
        const reportsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setReports(reportsData); // Fixed the stray 'A' typo here
        setLoading(false);
      }, (error) => {
        setConnError(error.message);
        setLoading(false);
      });
    } catch (err) {
      setConnError(err.message);
      setLoading(false);
    }
    return () => unsubscribe && unsubscribe(); 
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      const reportRef = doc(db, "reports", id);
      await updateDoc(reportRef, { status: newStatus });
    } catch (error) { 
      console.error(error); 
    }
  };

  // We only return the specific Report content here, not the sidebar!
  return (
    <div className="reports-page-wrapper">
      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--dusty-olive)', margin: 0 }}>
          User <span style={{ color: '#2d3436' }}>Reports</span>
        </h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          <p style={{ color: '#636e72', fontWeight: '500' }}>Live monitoring of environmental incidents.</p>
          
          <div className="filter-bar" style={{ display: 'flex', gap: '10px' }}>
            {['all', 'pending', 'solved'].map((type) => (
              <button 
                key={type} 
                onClick={() => setFilter(type)}
                style={{
                  padding: '8px 16px', borderRadius: '12px', border: '1px solid #eee',
                  background: filter === type ? 'var(--dusty-olive)' : '#fff', 
                  color: filter === type ? '#fff' : '#666', 
                  fontWeight: 'bold', cursor: 'pointer', transition: '0.3s'
                }}
              >
                {type.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="reports-container" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {connError && <p style={{ color: 'red', textAlign: 'center' }}>Error connecting to database: {connError}</p>}
        
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--dusty-olive)', fontWeight: 'bold' }}>Syncing Data...</p>
        ) : (
          reports?.filter(r => filter === 'all' || r.status === filter)
            .map(report => (
              <ReportCard key={report.id} data={report} onStatusChange={updateStatus} />
            ))
        )}
      </div>
    </div>
  );
}

function ReportCard({ data, onStatusChange }) {
  const formatTime = (ts) => ts ? new Date(ts.seconds * 1000).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : "Recently";

  return (
    <div className="report-card" style={{ 
      width: '100%', 
      display: 'flex', 
      flexDirection: 'row',
      alignItems: 'center',
      background: '#fff',
      border: '1.5px solid #f0f0f0',
      borderRadius: '20px',
      padding: '2rem',
      boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
      gap: '3rem',
      transition: 'transform 0.2s'
    }}>
      
      {/* Reporter Section */}
      <div style={{ flex: '0 0 220px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ width: '40px', height: '40px', background: '#f0f7f0', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fa-solid fa-user" style={{ color: 'var(--dusty-olive)', fontSize: '1.1rem' }}></i>
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#333' }}>{data.reporterName || "User"}</h4>
            <span style={{ color: 'var(--dusty-olive)', fontWeight: '700', fontSize: '0.85rem' }}>{data.reporterPhone}</span>
          </div>
        </div>
        <div style={{ color: '#aaa', fontSize: '0.75rem' }}>
          <i className="fa-regular fa-clock"></i> {formatTime(data.createdAt)}
        </div>
      </div>

      {/* Description Section */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ flex: 1, paddingRight: '2rem' }}>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '10px', alignItems: 'center' }}>
            <span style={{ background: '#e8f5e9', color: 'var(--dusty-olive)', fontSize: '0.75rem', padding: '4px 12px', borderRadius: '6px', fontWeight: 'bold', textTransform: 'uppercase' }}>
              {data.category || "Incident"}
            </span>
            <span style={{ color: '#777', fontSize: '0.9rem', fontWeight: '500' }}>
              <i className="fa-solid fa-location-dot" style={{ color: 'var(--dusty-olive)' }}></i> {data.location}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '1.05rem', lineHeight: '1.5', color: '#444' }}>
            {data.description}
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px', minWidth: '160px' }}>
          <div style={{ 
            fontSize: '0.75rem', padding: '5px 15px', borderRadius: '6px', fontWeight: 'bold',
            background: data.status === 'solved' ? 'var(--dusty-olive)' : 'var(--warning-yellow)',
            color: '#fff'
          }}>
            {data.status?.toUpperCase() || 'PENDING'}
          </div>
          
          <button 
            style={{ 
              width: '100%', padding: '12px', fontSize: '0.85rem', fontWeight: '800', borderRadius: '8px', cursor: 'pointer',
              background: 'var(--dark-green)', color: 'white', border: 'none'
            }}
            onClick={() => onStatusChange(data.id, data.status === 'solved' ? 'pending' : 'solved')}
          >
            {data.status === 'solved' ? 'RE-OPEN' : 'SOLVE'}
          </button>
        </div>
      </div> 
    </div>
  );
}

export default Report;
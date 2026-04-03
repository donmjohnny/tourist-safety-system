import React, { useState, useEffect } from 'react';
import { db, auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

const OfficerProfile = ({ onLogout }) => {
  const [officerData, setOfficerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false); 

  useEffect(() => {
    let unsubscribeSnapshot = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        const docRef = doc(db, "authorities", user.uid);
        unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            setOfficerData(docSnap.data());
          }
          setLoading(false);
        }, (error) => {
          console.error("Firestore Error:", error);
          setLoading(false);
        });
      } else {
        setOfficerData(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  // GUARANTEED LOGOUT LOGIC
  const handleConfirmLogout = async () => {
    try {
        await signOut(auth); // Kills the Firebase session
        if (onLogout) {
            onLogout(); // Tells App.jsx to show the login screen
        } else {
            window.location.reload(); // Fallback: forces browser to refresh and go to login
        }
    } catch (error) {
        console.error("Error logging out:", error);
    }
  };

  if (loading) return <div style={{ padding: '100px', textAlign: 'center', fontWeight: '700', color: '#698C5A' }}>Securing Profile Data...</div>;
  if (!officerData) return <div style={{ padding: '100px', textAlign: 'center', fontWeight: '700', color: '#C85A54' }}>Access Denied.</div>;

  return (
    <div className="profile-wrapper">
      <style>{`
        .profile-wrapper { animation: profileFadeIn 0.5s ease-out; width: 100%; position: relative; }
        @keyframes profileFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .profile-header-main h1 { font-size: 2.8rem; font-weight: 800; color: #2C3E25; margin: 0; }
        .profile-header-main p { color: #666; font-weight: 500; margin-top: 5px; }

        .profile-grid { display: grid; grid-template-columns: 350px 1fr; gap: 3rem; margin-top: 2.5rem; align-items: start; }

        /* --- THE SECURITY BADGE --- */
        .security-badge { 
            background: white; border-radius: 24px; overflow: hidden; 
            box-shadow: 0 8px 30px rgba(0,0,0,0.04); border: 1px solid #f0f0f0; 
        }
        .badge-top { background: #2C3E25; padding: 18px; color: white; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 800; font-size: 0.75rem; letter-spacing: 1px; }
        .badge-body { padding: 30px 20px; text-align: center; }
        .badge-photo { width: 110px; height: 110px; border-radius: 50%; object-fit: cover; border: 4px solid #F4F3EB; margin-bottom: 15px; }
        .badge-name { font-size: 1.5rem; color: #2C3E25; font-weight: 800; margin: 0; }
        .badge-dept { color: #698C5A; font-weight: 700; font-size: 0.8rem; text-transform: uppercase; margin-top: 5px; }

        .badge-info-strip { background: #fcfdfc; border-top: 1px solid #eee; display: flex; justify-content: space-around; padding: 15px 10px; }
        .strip-item { text-align: center; }
        .strip-item label { display: block; font-size: 0.6rem; font-weight: 800; color: #aaa; text-transform: uppercase; margin-bottom: 3px; }
        .strip-item p { font-size: 0.95rem; font-weight: 700; color: #2C3E25; margin: 0; }

        /* --- LOGOUT SYSTEM --- */
        .logout-container { margin-top: 20px; }
        .main-logout-btn {
            width: 100%; padding: 16px; border-radius: 16px; border: 2px solid rgba(200, 90, 84, 0.2);
            background: white; color: #C85A54; font-weight: 800; cursor: pointer; transition: 0.3s;
            display: flex; justify-content: center; align-items: center; gap: 10px; font-size: 0.95rem;
        }
        .main-logout-btn:hover { background: #fff5f5; border-color: #C85A54; }

        .confirm-box { 
            background: #fff5f5; padding: 18px; border-radius: 16px; border: 2px solid #C85A54;
            text-align: center; animation: shake 0.4s;
        }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
        .confirm-box p { font-weight: 700; color: #C85A54; margin-bottom: 15px; font-size: 0.9rem; margin-top: 0;}
        .confirm-btns { display: flex; gap: 10px; }
        .confirm-btns button { flex: 1; padding: 12px; border-radius: 10px; border: none; font-weight: 700; cursor: pointer; transition: 0.2s; }
        .btn-yes { background: #C85A54; color: white; }
        .btn-yes:hover { background: #a84640; }
        .btn-no { background: #e0e0e0; color: #333; }
        .btn-no:hover { background: #ccc; }

        /* --- DETAIL CARDS (Clean, Text-Based Design) --- */
        .details-grid-layout { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.2rem; }
        .info-card { 
            background: white; padding: 18px 22px; border-radius: 18px; border: 1px solid #f0f0f0; 
            display: flex; align-items: center; gap: 15px; transition: 0.3s;
        }
        .info-card:hover { border-color: #A1BE95; transform: translateY(-3px); box-shadow: 0 4px 15px rgba(0,0,0,0.03); }
        
        /* Clean Icon Wrapper instead of a bulky box */
        .clean-icon { 
            font-size: 1.4rem; color: #698C5A; width: 35px; text-align: center;
        }
        
        .text-box label { display: block; font-size: 0.65rem; font-weight: 800; color: #999; text-transform: uppercase; letter-spacing: 0.5px; }
        .text-box p { font-size: 1rem; font-weight: 700; color: #2C3E25; margin: 3px 0 0 0; }

        @media (max-width: 1100px) { .profile-grid { grid-template-columns: 1fr; max-width: 500px; margin: 2.5rem auto; } .details-grid-layout { grid-template-columns: 1fr; } }
      `}</style>

      <div className="profile-header-main">
        <h1>Officer Profile</h1>
        <p>EcoTrek Authority Management System</p>
      </div>

      <div className="profile-grid">
        {/* LEFT COLUMN */}
        <div className="badge-column">
          <div className="security-badge">
            <div className="badge-top">
              <i className="fa-solid fa-id-card"></i> ACTIVE CLEARANCE
            </div>
            <div className="badge-body">
              <img 
                src={officerData.photoURL || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"} 
                className="badge-photo" 
                alt="Profile" 
              />
              <h3 className="badge-name">{officerData.fullName}</h3>
              <p className="badge-dept">{officerData.department} Force</p>
            </div>
            <div className="badge-info-strip">
              <div className="strip-item"><label>Badge ID</label><p>#{officerData.badgeId}</p></div>
              <div className="strip-item"><label>Jurisdiction</label><p>Zone {officerData.assignedZone}</p></div>
            </div>
          </div>

          <div className="logout-container">
            {!showConfirm ? (
              <button className="main-logout-btn" onClick={() => setShowConfirm(true)}>
                <i className="fa-solid fa-right-from-bracket"></i> LOGOUT
              </button>
            ) : (
              <div className="confirm-box">
                <p>Are you sure you want to log out?</p>
                <div className="confirm-btns">
                  <button className="btn-yes" onClick={handleConfirmLogout}>YES</button>
                  <button className="btn-no" onClick={() => setShowConfirm(false)}>NO</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="info-column">
          <div className="details-grid-layout">
            <InfoCard icon="fa-user-shield" label="Designation" value="Field Authority" />
            <InfoCard icon="fa-fingerprint" label="Identity" value="Biometric Verified" />
            <InfoCard icon="fa-building" label="Department" value={officerData.department} />
            <InfoCard icon="fa-location-crosshairs" label="Active Sector" value={`Zone ${officerData.assignedZone}`} />
            <InfoCard icon="fa-envelope" label="Email Address" value={officerData.email} />
            <InfoCard icon="fa-phone" label="Contact Number" value={officerData.phone} />
            <InfoCard icon="fa-calendar-check" label="Auth Since" value={new Date(officerData.createdAt).toLocaleDateString()} />
            <InfoCard icon="fa-key" label="Security Level" value="Lvl 4 Operative" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Clean, borderless sub-component for info cards
const InfoCard = ({ icon, label, value }) => (
  <div className="info-card">
    <div className="clean-icon">
      <i className={`fa-solid ${icon}`}></i>
    </div>
    <div className="text-box">
      <label>{label}</label>
      <p>{value || 'N/A'}</p>
    </div>
  </div>
);

export default OfficerProfile;
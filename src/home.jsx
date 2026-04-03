import React, { useState, useEffect, useRef } from 'react';

// =======================================================
// IMPORTING YOUR ACTUAL FILES
// =======================================================
import Map from './map';
import Camera from './camera';
import Report from './Report';
import Profile from './Profile';

const Home = () => {
    const [activeNav, setActiveNav] = useState('Home');
    
    const mascotRef = useRef(null);
    const navItemsRef = useRef({});

    // Spider Mascot Movement Logic
    const moveSpider = (name) => {
        const element = navItemsRef.current[name];
        const mascot = mascotRef.current;
        if (!element || !mascot) return;

        if (window.innerWidth > 900) {
            // Desktop: Spider moves vertically
            const center = element.offsetTop + (element.offsetHeight / 2) - 15;
            mascot.style.transform = `translateY(${center}px)`;
            mascot.style.left = "-25px"; 
            mascot.style.top = "0";
        } else {
            // Mobile: Spider moves horizontally
            const center = element.offsetLeft + (element.offsetWidth / 2) - 15;
            mascot.style.transform = `translateX(${center}px)`;
            mascot.style.top = "-25px";
            mascot.style.left = "0";
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => moveSpider(activeNav), 100);
        const handleResize = () => moveSpider(activeNav);
        window.addEventListener('resize', handleResize);
        
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', handleResize);
        };
    }, [activeNav]);

    // Navigation links - Updated "Camera" to "Alert"
    const navLinks = [
        { name: 'Home', icon: 'fa-solid fa-house' },
        { name: 'Map', icon: 'fa-solid fa-map-location-dot' },
        { name: 'Alert', icon: 'fa-solid fa-bell' }, // Change made here
        { name: 'Reports', icon: 'fa-solid fa-triangle-exclamation' },
        { name: 'Profile', icon: 'fa-solid fa-user' }
    ];

    // ==========================================
    // DYNAMIC CONTENT SWITCHER 
    // ==========================================
    const renderMainContent = () => {
        switch (activeNav) {
            case 'Map': 
                return <Map />;
            case 'Alert': // Updated to match the new nav name
                return <Camera />; // Still renders your Camera component
            case 'Reports': 
                return <Report />;
            case 'Profile': 
                return <Profile />;
            case 'Home':
            default:
                return (
                    <>
                        <section className="glass-card hero-section">
                            <div className="hero-text">
                                <h1>Explore the Wild, <br /><span>Stay Secure.</span></h1>
                                <p>Your intelligent companion for safe trekking. Real-time zoning, weather alerts, and emergency response integration.</p>
                                <button 
                                    className="btn-primary" 
                                    onClick={() => setActiveNav('Map')}
                                >
                                    Start Monitoring <i className="fa-solid fa-person-hiking" style={{marginLeft: '8px'}}></i>
                                </button>
                            </div>
                            <div className="hero-image"><i className="fa-solid fa-map-location-dot"></i></div>
                        </section>

                        <div className="features-grid">
                            <div className="glass-card">
                                <div className="feature-title">Zone Awareness</div>
                                <p style={{ opacity: 0.8, lineHeight: 1.5 }}>Detects whether you are in a safe, caution, or restricted zone instantly.</p>
                            </div>
                            <div className="glass-card">
                                <div className="feature-title">Location Tracking</div>
                                <p style={{ opacity: 0.8, lineHeight: 1.5 }}>Movement tracking to assist rescue teams during emergencies.</p>
                            </div>
                            <div className="glass-card">
                                <div className="feature-title">SOS Response</div>
                                <p style={{ opacity: 0.8, lineHeight: 1.5 }}>Sends SOS alerts with precise coordinates to authorities.</p>
                            </div>
                        </div>

                        <section className="glass-card">
                            <h2 style={{ marginBottom: '1.2rem' }}>Safety Zones</h2>
                            <p style={{ marginBottom: '8px' }}><strong style={{ color: 'var(--safe-green)' }}>Green Zone</strong> — Safe areas with standard monitoring.</p>
                            <p style={{ marginBottom: '8px' }}><strong style={{ color: 'var(--warning-yellow)' }}>Yellow Zone</strong> — Caution due to terrain or weather.</p>
                            <p><strong style={{ color: 'var(--danger-red)' }}>Red Zone</strong> — Restricted or high-risk regions.</p>
                        </section>
                    </>
                );
        }
    };

    return (
        <div className="home-container">
            <style>{`
                /* VITE OVERRIDE */
                html, body, #root {
                    margin: 0 !important; padding: 0 !important;
                    width: 100% !important; max-width: none !important;
                    min-height: 100vh !important; display: block !important;
                    text-align: left !important; overflow-x: hidden;
                }

                :root {
                    --dusty-olive: #698C5A; --muted-olive: #A1BE95;
                    --soft-linen: #fcfdfc; 
                    --dark-green: #2C3E25; --danger-red: #C85A54;
                    --warning-yellow: #D9A648; --safe-green: #698C5A;
                    --glass-bg: #ffffff; 
                    --glass-border: 1px solid #f0f0f0;
                    --glass-shadow: 0 4px 15px rgba(0,0,0,0.02);
                    --radius: 24px;
                }

                * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Poppins', sans-serif; }

                .home-container {
                    min-height: 100vh; width: 100vw; color: var(--dark-green);
                    background: var(--soft-linen); display: flex; position: relative;
                }

                .ambient-container { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
                .leaf {
                    position: absolute; width: 30px; height: 30px; background: var(--dusty-olive);
                    border-radius: 5px 30px; opacity: 0; animation: falling 15s infinite linear; top: -10%;
                }
                .leaf:nth-child(even) { background: var(--muted-olive); width: 20px; height: 20px; border-radius: 30px 5px; }

                @keyframes falling {
                    0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
                    10% { opacity: 0.7; }
                    100% { transform: translate(100px, 110vh) rotate(360deg); opacity: 0; }
                }

                .navbar {
                    width: 280px; height: 96vh; margin: 2vh;
                    background: var(--glass-bg); border: var(--glass-border); border-radius: 30px;
                    padding: 2.5rem 1.5rem; display: flex; flex-direction: column;
                    z-index: 1000; box-shadow: var(--glass-shadow); position: fixed;
                    top: 0; left: 0; overflow: visible !important; 
                }

                .brand { 
                    font-size: 1.8rem; font-weight: 800; margin-bottom: 3rem; 
                    display: flex; align-items: center; gap: 12px; padding-left: 10px; 
                    color: var(--dark-green);
                }
                .brand-leaf { color: var(--dusty-olive); font-size: 1.8rem; }

                .nav-links { display: flex; flex-direction: column; gap: 10px; position: relative; flex: 1; overflow: visible !important; }
                
                .nav-item {
                    color: #636e72; padding: 14px 18px; border-radius: 18px; 
                    display: flex; align-items: center; gap: 15px; font-weight: 600; 
                    transition: 0.3s; position: relative; z-index: 2; cursor: pointer;
                }
                .nav-item.active, .nav-item:hover { 
                    color: var(--dusty-olive); 
                    background: rgba(105, 140, 90, 0.1); 
                }

                .nav-mascot {
                    position: absolute; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;
                    font-size: 1.5rem; color: var(--dark-green); transition: all 0.5s cubic-bezier(0.68, -0.55, 0.27, 1.55);
                    z-index: 50; pointer-events: none; 
                }
                
                .nav-mascot::before {
                    content: ""; position: absolute; left: 50%; bottom: 100%; 
                    width: 1.5px; height: 2000px; 
                    background: linear-gradient(to top, rgba(44, 62, 37, 0.4), transparent); 
                    z-index: -1; transform: translateX(-50%);
                }

                .main-content { 
                    flex: 1; margin-left: 310px; padding: 3rem; z-index: 10; width: calc(100% - 310px);
                }
                
                .glass-card {
                    background: var(--glass-bg); border-radius: var(--radius);
                    padding: 2.5rem; border: var(--glass-border); box-shadow: var(--glass-shadow);
                    margin-bottom: 2rem; transition: 0.3s;
                }
                .glass-card:hover { transform: translateY(-5px); box-shadow: 0 8px 25px rgba(0,0,0,0.04); }

                .hero-section { display: flex; align-items: center; justify-content: space-between; padding: 3.5rem; }
                .hero-text h1 { font-size: 4rem; line-height: 1.1; margin-bottom: 1rem; color: var(--dark-green); }
                .hero-text h1 span { color: var(--dusty-olive); }
                .hero-image { font-size: 10rem; color: var(--dusty-olive); opacity: 0.3; animation: floatIcon 6s ease-in-out infinite; }
                @keyframes floatIcon { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }

                .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 2rem; }
                .feature-title { font-weight: 700; margin-bottom: 10px; font-size: 1.2rem; color: var(--dark-green); }
                
                .btn-primary {
                    padding: 16px 40px; border-radius: 30px; background: var(--dark-green);
                    color: white; font-weight: 700; border: none; font-size: 1rem; cursor: pointer; transition: 0.3s; margin-top: 1.5rem;
                }
                .btn-primary:hover { background: var(--dusty-olive); }

                @media (max-width: 900px) {
                    .navbar { width: 100%; height: 75px; margin: 0; border-radius: 0; bottom: 0; top: auto; flex-direction: row; padding: 0 10px; background: white; z-index: 2000; }
                    .brand, .nav-item span { display: none; }
                    .nav-links { flex-direction: row; justify-content: space-around; width: 100%; align-items: center; flex: 1; margin: 0; }
                    
                    .nav-mascot::before {
                        bottom: auto; right: 100%; top: 50%; width: 2000px; height: 1.5px;
                        background: linear-gradient(to left, rgba(44, 62, 37, 0.4), transparent);
                        transform: translateY(-50%);
                    }
                    .main-content { margin-left: 0; width: 100%; padding: 1.5rem; padding-bottom: 100px; }
                    .hero-section { flex-direction: column-reverse; text-align: center; padding: 2rem 1rem; }
                    .hero-text h1 { font-size: 2.5rem; }
                }
            `}</style>

            {/* BACKGROUND LEAVES */}
            <div className="ambient-container">
                {[...Array(12)].map((_, i) => (
                    <div 
                        key={i} 
                        className="leaf" 
                        style={{ 
                            left: `${(i * 8) + 5}%`, 
                            animationDelay: `${i * 1.5}s`,
                            animationDuration: `${12 + (i % 5)}s` 
                        }}
                    ></div>
                ))}
            </div>

            {/* SIDEBAR */}
            <nav className="navbar">
                <div className="brand">
                    <i className="fa-solid fa-leaf brand-leaf"></i> 
                    EcoTrek
                </div>

                <div className="nav-links">
                    {/* SPIDER MASCOT */}
                    <div className="nav-mascot" ref={mascotRef}>
                        <i className="fa-solid fa-spider"></i>
                    </div>
                    
                    {navLinks.map((item) => (
                        <div 
                            key={item.name}
                            ref={el => navItemsRef.current[item.name] = el}
                            className={`nav-item ${activeNav === item.name ? 'active' : ''}`}
                            onClick={() => setActiveNav(item.name)}
                        >
                            <i className={item.icon} style={{ width: '24px', textAlign: 'center' }}></i> 
                            <span>{item.name}</span>
                        </div>
                    ))}
                </div>
            </nav>

            {/* MAIN CONTENT AREA */}
            <div className="main-content">
                {renderMainContent()}
            </div>
        </div>
    );
};

export default Home;
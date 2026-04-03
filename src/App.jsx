import { useState, useEffect } from 'react';
import { auth, db } from './firebase'; 
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth'; 
import { doc, setDoc, getDoc } from 'firebase/firestore'; 
import Home from './home'; 

function App() {
  // --- PAGE SWITCHER ---
  const [currentPage, setCurrentPage] = useState('login'); 

  // --- LOGIN STATES ---
  const [mode, setMode] = useState('mode-login'); 
  const [isLoginActive, setIsLoginActive] = useState(true);
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [starStyle, setStarStyle] = useState({});

  useEffect(() => {
    const interval = setInterval(() => {
        const startY = Math.random() * 20 + '%';
        const startX = Math.random() * 50 + 40 + '%';
        const endY = (parseFloat(startY) + Math.random() * 25 + 5) + '%';
        const endX = Math.random() * 40 + '%';
        setStarStyle({ '--start-y': startY, '--start-x': startX, '--end-y': endY, '--end-x': endX });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleForm = (target) => {
    setMsg({ type: '', text: '' });
    if (target === 'signup') {
        setIsLoginActive(false);
        setMode('mode-signup');
    } else {
        setIsLoginActive(true);
        setMode('mode-login');
    }
  };

  const handleFocus = () => { if (mode === 'mode-storm') setMode('mode-login'); };

  const handleLogin = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const docRef = doc(db, "authorities", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            setMode('mode-success');
            setMsg({ type: 'success', text: 'Authority Login Successful. Accessing Dashboard...' });
            
            setTimeout(() => {
                setCurrentPage('dashboard');
                setMode('mode-login'); 
                setMsg({ type: '', text: '' });
            }, 2000);
            
        } else {
            await signOut(auth);
            setMode('mode-storm');
            setMsg({ type: 'error', text: 'Access Denied: Not an Authority.' });
            setShake(true);
            setTimeout(() => setShake(false), 500);
        }

    } catch (error) {
        setMode('mode-storm');
        setMsg({ type: 'error', text: "Access Denied: Incorrect credentials!" });
        setShake(true);
        setTimeout(() => setShake(false), 500);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const email = e.target.signupEmail.value;
    const password = e.target.signupPassword.value;
    const name = e.target.signupName.value;
    const phone = e.target.signupPhone.value;
    const dept = e.target.signupDept.value;
    const badge = e.target.signupBadge.value;
    const zone = e.target.signupZone.value;

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        await setDoc(doc(db, "authorities", user.uid), {
            fullName: name,
            email: email,
            phone: phone,
            department: dept,
            badgeId: badge,
            assignedZone: zone,
            role: "authority",
            createdAt: new Date().toISOString()
        });
        
        alert("Registration Submitted!");
        toggleForm('login');
    } catch (error) {
        alert("Error: " + error.message);
    }
  };

  const handleLogout = async () => {
      await signOut(auth);
      setCurrentPage('login');
  };

  // --- DASHBOARD VIEW ---
  if (currentPage === 'dashboard') {
      return <Home onLogout={handleLogout} />;
  }

  // --- LOGIN VIEW ---
  return (
    <div className={`login-wrapper ${mode}`}>
        <style>{`
            /* Kills the default Vite logo/center styles */
            #root {
                max-width: none !important;
                margin: 0 !important;
                padding: 0 !important;
                text-align: left !important;
            }

            .login-wrapper {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                overflow: hidden; background-color: #0f1014; display: flex;
                justify-content: center; align-items: center; z-index: 9999;
            }
            .login-bg-container { position: absolute; inset: 0; background: url('/bg.jpg') no-repeat center center; background-size: cover; z-index: 1; transition: filter 1s ease; }
            .warm-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(255, 160, 50, 0.3), transparent); opacity: 0; z-index: 2; transition: opacity 1s; }
            
            .celestial-cycle { position: absolute; top: 50%; left: 85%; width: 0; height: 0; z-index: 4; transform: rotate(-110deg); transition: transform 1.5s cubic-bezier(0.34, 1.56, 0.64, 1); }
            .sun-orb { position: absolute; top: -250px; left: -100px; width: 200px; height: 200px; background: #ffaa55; border-radius: 50%; box-shadow: 0 0 60px rgba(255, 170, 85, 0.6); opacity: 0; }
            .moon-orb { position: absolute; top: 130px; left: -80px; width: 160px; height: 160px; background: #fdfcf0; border-radius: 50%; box-shadow: 0 0 30px rgba(255, 255, 255, 0.5); opacity: 0; }

            .login-container-box { position: relative; width: 400px; height: 500px; z-index: 10; transition: 0.6s; }
            .login-container-box.expanded { width: 90vw; max-width: 750px; height: 85vh; }

            .form-box { position: absolute; inset: 0; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 20px; backdrop-filter: blur(15px); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px; opacity: 0; pointer-events: none; transition: 0.5s; }
            .form-box.active { opacity: 1; pointer-events: auto; transform: translateX(0); }
            
            .input-box { position: relative; margin: 15px 0; width: 100%; border-bottom: 2px solid #fff; }
            .input-box input, .input-box select { width: 100%; height: 40px; background: transparent; border: none; outline: none; color: #fff; }
            .input-box label { position: absolute; top: 50%; left: 0; transform: translateY(-50%); color: #fff; transition: .5s; }
            .input-box input:focus~label, .input-box input:valid~label { top: -5px; color: #ffaa55; font-size: 0.8em; font-weight: bold; }

            .login-btn { width: 100%; height: 45px; background: #fff; border: none; border-radius: 40px; cursor: pointer; font-weight: 600; margin-top: 20px; }
            .toggle-link { color: #fff; margin-top: 20px; cursor: pointer; font-size: 0.9em; }

            /* State Modes */
            .mode-login .sun-orb, .mode-login .warm-overlay { opacity: 1; }
            .mode-login .celestial-cycle { transform: rotate(0deg); }
            .mode-signup .celestial-cycle { transform: rotate(180deg); }
            .mode-signup .moon-orb { opacity: 1; }
            
            .shake { animation: shake 0.5s; }
            @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
            .error-msg { color: #ff6b6b; position: absolute; top: 20px; }
            .success-msg { color: #2ecc71; position: absolute; top: 20px; }
        `}</style>

        <div className="login-bg-container"></div>
        <div className="warm-overlay"></div>
        
        <div className="celestial-cycle">
            <div className="sun-orb"></div>
            <div className="moon-orb"></div>
        </div>

        <div className={`login-container-box ${!isLoginActive ? 'expanded' : ''}`}>
            {/* LOGIN FORM */}
            <div className={`form-box ${isLoginActive ? 'active' : ''} ${shake ? 'shake' : ''}`}>
                <p className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</p>
                <h2 style={{color: 'white', marginBottom: '20px'}}>Authority Portal</h2>
                <form onSubmit={handleLogin} style={{ width: '100%' }}>
                    <div className="input-box">
                        <input type="email" name="email" required onFocus={handleFocus} />
                        <label>Official Email</label>
                    </div>
                    <div className="input-box">
                        <input type="password" name="password" required onFocus={handleFocus} />
                        <label>Password</label>
                    </div>
                    <button className="login-btn" type="submit">Secure Login</button>
                </form>
                <div className="toggle-link" onClick={() => toggleForm('signup')}>Request Authority Access? <b>Register</b></div>
            </div>

            {/* SIGNUP FORM */}
            <div className={`form-box ${!isLoginActive ? 'active' : ''}`} style={{ justifyContent: 'flex-start', paddingTop: '30px', overflowY: 'auto' }}>
                <h2 style={{ color: 'white', marginBottom: '10px' }}>Registration</h2>
                <form onSubmit={handleSignup} style={{ width: '100%' }}>
                    <div className="input-box"><input type="text" name="signupName" required /><label>Full Name</label></div>
                    <div className="input-box"><input type="tel" name="signupPhone" required /><label>Phone</label></div>
                    <div className="input-box">
                        <select name="signupDept" required style={{background: '#333'}}>
                            <option value="forest">Forest Department</option>
                            <option value="police">Local Police</option>
                            <option value="medical">Medical Team</option>
                        </select>
                    </div>
                    <div className="input-box"><input type="text" name="signupBadge" required /><label>Badge ID</label></div>
                    <div className="input-box"><input type="email" name="signupEmail" required /><label>Email</label></div>
                    <div className="input-box"><input type="password" name="signupPassword" required /><label>Password</label></div>
                    <button className="login-btn" type="submit">Submit</button>
                </form>
                <div className="toggle-link" onClick={() => toggleForm('login')}>Back to Login</div>
            </div>
        </div>
    </div>
  );
}

export default App;
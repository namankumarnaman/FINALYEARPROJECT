import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios'; 
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import {
    User, Lock, GraduationCap, Settings,
    BookOpen, Mail, Briefcase, ShieldCheck, Library,
    Home as HostelIcon, Award, ArrowLeft, CheckCircle, AlertCircle, X,
    Eye, EyeOff,
    Facebook, Twitter, Linkedin, Instagram, Youtube
} from 'lucide-react';
import '../styles/Login.css';
import '../styles/Home.css';

const Login = () => {
    const navigate = useNavigate();
    const { login, register } = useAuth();

    // --- STATE MANAGEMENT ---
    const [activeTab, setActiveTab] = useState('student');
    const [role, setRole] = useState('student'); 
    const [view, setView] = useState('login');
    const [credentials, setCredentials] = useState({ userId: '', password: '' });

    // API/Backend Interaction States
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // Forgot Password States
    const [forgotEmail, setForgotEmail] = useState('');
    const [resetSent, setResetSent] = useState(false);

    // Password Visibility States
    const [showLoginPwd, setShowLoginPwd] = useState(false);
    const [showRegPwd, setShowRegPwd] = useState(false);
    const [showRegConfirmPwd, setShowRegConfirmPwd] = useState(false);

    const getOrdinal = (n) => {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setView('login');
        setErrorMsg('');
        setResetSent(false);
        setForgotEmail('');

        setShowLoginPwd(false);
        setShowRegPwd(false);
        setShowRegConfirmPwd(false);

        setCredentials({ userId: '', password: '' });

        if (tab === 'student') setRole('student');
        if (tab === 'academic') setRole('faculty');
        if (tab === 'admin') setRole('library');
        if (tab === 'principal') setRole('principal');
    };

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
        if (errorMsg) setErrorMsg('');
    };

    // --- SMART DUAL-ROLE LOGIN BYPASS LOGIC ---
    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!credentials.userId || !credentials.password) {
            setErrorMsg("Please enter your ID/Email and Password.");
            return;
        }

        setLoading(true);
        try {
            // STEP 1: Get actual DB role
            const res = await axios.post("http://127.0.0.1:5000/api/auth/login", {
                email: credentials.userId,
                password: credentials.password
            });

            const actualUser = res.data.user;
            const primaryRole = actualUser.role; // e.g., 'hod', 'faculty', 'technical_assistant'
            const additionalRoles = actualUser.additionalRoles || [];

            // STEP 2: Configure Allowed Roles
            let allowedRoles = [primaryRole, ...additionalRoles];
            
            // ANY College Staff (HOD, TA, Library, Hostel, Academic, Principal) can act as a Faculty.
            if (primaryRole !== 'student' && !allowedRoles.includes('faculty')) {
                allowedRoles.push('faculty');
            }

            // STEP 3: Check if the user is authorized for the UI card they clicked
            if (!allowedRoles.includes(role)) { 
                setErrorMsg(`Access Denied: You do not have permission to log in as ${getRoleLabel(role)}.`);
                setLoading(false);
                return;
            }

            // STEP 4: Call AuthContext with the PRIMARY role to bypass its internal strict check
            await login(credentials.userId, credentials.password, primaryRole);

            // STEP 5: EXACT ROUTING (Jis card pe click kiya, usi dashboard me bhejo!)
            // No exceptions. If TA clicks Faculty -> Goes to Faculty Dashboard.
            navigate(`/${role}/dashboard`);

        } catch (err) {
            setErrorMsg(err.response?.data?.message || err.message || "Invalid ID/Email or Password.");
        } finally {
            setLoading(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());

        if (data.password !== data.confirmPassword) {
            setErrorMsg("Passwords do not match!");
            return;
        }

        setLoading(true);
        try {
            await register({
                userId: data.regNo || data.rollNo, // Uses RollNo if RegNo is N/A
                email: data.email,
                name: data.fullName,
                password: data.password,
                confirmPassword: data.confirmPassword,
                role: 'student',
                regNo: data.regNo || 'N/A', // Send N/A if blank
                rollNo: data.rollNo,
                branch: data.branch,
                semester: data.semester,
                session: data.session,
                mobile: data.mobile,
                dob: data.dob,
                gender: data.gender,
                accommodation: 'Day Scholar' // Handled by backend/default
            });
            setShowModal(true);
        } catch (err) {
            setErrorMsg(err.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleForgotSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1200));
        setLoading(false);
        setResetSent(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setView('login');
    };

    const getRoleLabel = (roleKey = role) => {
        const roleLabels = {
            'student': 'Student', 
            'faculty': 'Faculty', 
            'hod': 'HOD',
            'academic_incharge': 'Academic Incharge', 
            'principal': 'Principal',
            'library': 'Library Admin', 
            'hostel': 'Hostel Admin'
        };
        return roleLabels[roleKey] || roleKey;
    };

    const isRegisterView = view === 'register';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--light-bg, #f5f7fa)' }}>

            <style>
                {`
                @media (max-width: 768px) {
                    .responsive-login-card { flex-direction: column !important; max-height: none !important; height: auto !important; }
                    .responsive-branding { flex: none !important; min-height: 140px !important; padding: 20px 15px !important; }
                    .responsive-branding img { width: 50px !important; height: auto !important; margin-bottom: 5px !important; }
                    .responsive-branding h2 { font-size: 1.2rem !important; margin: 5px 0 2px 0 !important; white-space: normal !important; }
                    .responsive-branding p { font-size: 0.85rem !important; }
                    .responsive-form-section { padding: 20px 15px !important; flex: none !important; }
                    .form-grid { grid-template-columns: 1fr !important; gap: 10px !important; }
                    .form-grid .input-group { grid-column: 1 / span 1 !important; }
                    .form-scroll-area { max-height: none !important; overflow-y: visible !important; }
                }
                `}
            </style>

            <Navbar />

            <div className="login-container" style={{ flexGrow: 1, padding: '40px 5%', display: 'flex', alignItems: 'center' }}>

                <div style={{ maxWidth: isRegisterView ? '1050px' : '900px', width: '100%', margin: '0 auto', transition: 'max-width 0.4s ease' }}>
                    <div className="login-card responsive-login-card" style={{ display: 'flex', flexDirection: 'row', overflow: 'hidden', maxHeight: isRegisterView ? 'none' : '90vh' }}>

                        <div className="login-branding responsive-branding" style={{
                            backgroundImage: `url('${process.env.PUBLIC_URL}https://res.cloudinary.com/dshdogmuk/image/upload/v1777714112/conference-hall_lbp1zd.jpg')`,
                            backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative',
                            flex: isRegisterView ? '0.7' : '1',
                            transition: 'all 0.4s ease'
                        }}>
                            <div style={{ position: 'relative', zIndex: 2, transform: isRegisterView ? 'scale(0.85)' : 'scale(1)', transition: 'transform 0.4s ease' }}>
                                <img src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714136/gec-sheohar-logo_pdhqud.png" alt="GEC Logo" className="login-logo" style={{ margin: '0 auto' }} />
                                <h2>GEC Sheohar</h2>
                                <p>Centralized ERP System</p>
                            </div>
                            <div className="branding-overlay" style={{
                                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                background: 'linear-gradient(to bottom, rgba(0, 51, 102, 0.85), rgba(0, 34, 68, 0.95))', zIndex: 1
                            }}></div>
                        </div>

                        <div className="login-form-section responsive-form-section" style={{
                            flex: isRegisterView ? '1.5' : '1.3',
                            padding: isRegisterView ? '20px 35px' : '35px 40px',
                            transition: 'all 0.4s ease'
                        }}>

                            <div className="form-header" style={{ marginBottom: isRegisterView ? '10px' : '15px' }}>
                                <h3>
                                    {view === 'register' ? 'Student Registration' :
                                        view === 'forgot' ? 'Reset Password' :
                                            `${getRoleLabel()} Login`}
                                </h3>
                                <p>{view === 'login' ? 'Select your role and enter ID/Email with password' : ''}</p>
                            </div>

                            <div className="role-selector" style={{ marginBottom: isRegisterView ? '10px' : '15px' }}>
                                <button className={`role-btn ${activeTab === 'student' ? 'active' : ''}`} onClick={() => handleTabChange('student')}>
                                    <GraduationCap size={16} /> Student
                                </button>
                                <button className={`role-btn ${activeTab === 'academic' ? 'active' : ''}`} onClick={() => handleTabChange('academic')}>
                                    <BookOpen size={16} /> Academic
                                </button>
                                <button className={`role-btn ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => handleTabChange('admin')}>
                                    <Settings size={16} /> Admin/Staff
                                </button>
                                <button
                                    className={`role-btn ${activeTab === 'principal' ? 'active' : ''}`}
                                    onClick={() => handleTabChange('principal')}
                                    style={{ color: activeTab === 'principal' ? '#fff' : 'var(--bihar-accent)' }}
                                >
                                    <ShieldCheck size={16} /> Principal
                                </button>
                            </div>

                            <div className="form-scroll-area" style={{ overflowY: 'auto', paddingRight: '5px' }}>

                                {errorMsg && (
                                    <div style={{ background: '#fdecea', color: '#e74c3c', padding: '10px 15px', borderRadius: '6px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', border: '1px solid #fadbd8' }}>
                                        <AlertCircle size={16} /> {errorMsg}
                                    </div>
                                )}

                                {view === 'forgot' && (
                                    <div className="login-form">
                                        {resetSent ? (
                                            <div style={{ textAlign: 'center', padding: '20px 0', animation: 'fadeIn 0.5s' }}>
                                                <CheckCircle size={50} color="#27ae60" style={{ margin: '0 auto 15px auto' }} />
                                                <h4 style={{ color: 'var(--primary-blue)', marginBottom: '10px', fontSize: '1.2rem' }}>Link Sent Successfully!</h4>
                                                <p style={{ color: '#555', fontSize: '0.95rem', lineHeight: '1.6' }}>
                                                    A password reset link has been sent to your registered email address:<br />
                                                    <strong style={{ color: 'var(--text-dark)' }}>{forgotEmail}</strong>
                                                </p>
                                                <button onClick={() => { setView('login'); setResetSent(false); setForgotEmail(''); }} className="login-submit-btn" style={{ marginTop: '25px' }}>
                                                    Back to Login
                                                </button>
                                            </div>
                                        ) : (
                                            <form onSubmit={handleForgotSubmit}>
                                                <p className="info-text">Enter the email linked to your {getRoleLabel()} account to receive a reset link.</p>
                                                <div className="input-group">
                                                    <label>Registered Email Address <span style={{ color: 'red' }}>*</span></label>
                                                    <div className="input-wrapper">
                                                        <Mail className="input-icon" size={20} />
                                                        <input type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder={`e.g. ${role}@gecsheohar.ac.in`} required />
                                                    </div>
                                                </div>
                                                <button type="submit" className="login-submit-btn" disabled={loading} style={{ opacity: loading ? 0.7 : 1 }}>
                                                    {loading ? 'Processing...' : 'Send Reset Link'}
                                                </button>

                                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '15px', color: 'var(--primary-blue)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }} onClick={() => { setView('login'); setErrorMsg(''); }}>
                                                    <ArrowLeft size={16} style={{ marginRight: '5px' }} /> Back to Login
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                )}

                                {view === 'register' && activeTab === 'student' && (
                                    <form className="login-form" onSubmit={handleRegisterSubmit}>
                                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 12px' }}>
                                            
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Full Name <span style={{ color: 'red' }}>*</span></label>
                                                <input type="text" name="fullName" className="standard-input" placeholder="Enter Name" required style={{ padding: '7px 10px', fontSize: '0.85rem' }} />
                                            </div>
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Registration No. (Enter N/A if none)</label>
                                                <input type="text" name="regNo" className="standard-input" placeholder="e.g. 22105... or N/A" style={{ padding: '7px 10px', fontSize: '0.85rem' }} />
                                            </div>

                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Roll No. <span style={{ color: 'red' }}>*</span></label>
                                                <input type="text" name="rollNo" className="standard-input" placeholder="e.g. S-22501" required style={{ padding: '7px 10px', fontSize: '0.85rem' }} />
                                            </div>
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Email ID <span style={{ color: 'red' }}>*</span></label>
                                                <input type="email" name="email" className="standard-input" placeholder="student@gmail.com" required style={{ padding: '7px 10px', fontSize: '0.85rem' }} />
                                            </div>

                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Mobile No. <span style={{ color: 'red' }}>*</span></label>
                                                <input type="tel" name="mobile" pattern="^[0-9]{10}$" title="Must be exactly 10 digits." className="standard-input" placeholder="9999999999" required style={{ padding: '7px 10px', fontSize: '0.85rem' }} />
                                            </div>
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Date of Birth <span style={{ color: 'red' }}>*</span></label>
                                                <input type="date" name="dob" className="standard-input" required style={{ padding: '7px 10px', fontSize: '0.85rem' }} />
                                            </div>

                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Branch <span style={{ color: 'red' }}>*</span></label>
                                                <select name="branch" className="standard-input" required style={{ padding: '7px 10px', fontSize: '0.85rem' }}>
                                                    <option value="">Select Branch</option>
                                                    <option value="CE">CE</option>
                                                    <option value="ECE">ECE</option>
                                                    <option value="EE">EE</option>
                                                    <option value="ME">ME</option>
                                                    <option value="CSE(DS)">CSE(DS)</option>
                                                    <option value="CECA">CECA</option>
                                                </select>
                                            </div>
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Semester <span style={{ color: 'red' }}>*</span></label>
                                                <select name="semester" className="standard-input" required style={{ padding: '7px 10px', fontSize: '0.85rem' }}>
                                                    <option value="">Select Sem</option>
                                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => <option key={sem} value={sem}>{getOrdinal(sem)} Sem</option>)}
                                                </select>
                                            </div>

                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Session <span style={{ color: 'red' }}>*</span></label>
                                                <input type="text" name="session" pattern="^\d{4}-\d{4}$" title="Format must be YYYY-YYYY, e.g., 2022-2026" className="standard-input" placeholder="e.g. 2022-2026" required style={{ padding: '7px 10px', fontSize: '0.85rem' }} />
                                            </div>
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Gender <span style={{ color: 'red' }}>*</span></label>
                                                <select name="gender" className="standard-input" required style={{ padding: '7px 10px', fontSize: '0.85rem' }}>
                                                    <option value="">Select Gender</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                </select>
                                            </div>
                                            
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Create Password <span style={{ color: 'red' }}>*</span></label>
                                                <div style={{ position: 'relative' }}>
                                                    <input type={showRegPwd ? "text" : "password"} name="password" pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}" title="Must contain at least 8 chars, including uppercase, lowercase, number & special char." className="standard-input" placeholder="********" required style={{ padding: '7px 35px 7px 10px', fontSize: '0.85rem' }} />
                                                    <button type="button" onClick={() => setShowRegPwd(!showRegPwd)} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888', display: 'flex', alignItems: 'center', padding: 0 }}>
                                                        {showRegPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="input-group" style={{ marginBottom: 0 }}>
                                                <label style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Confirm Password <span style={{ color: 'red' }}>*</span></label>
                                                <div style={{ position: 'relative' }}>
                                                    <input type={showRegConfirmPwd ? "text" : "password"} name="confirmPassword" pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}" className="standard-input" placeholder="********" required style={{ padding: '7px 35px 7px 10px', fontSize: '0.85rem' }} />
                                                    <button type="button" onClick={() => setShowRegConfirmPwd(!showRegConfirmPwd)} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888', display: 'flex', alignItems: 'center', padding: 0 }}>
                                                        {showRegConfirmPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                            </div>
                                            <div style={{ gridColumn: '1 / span 2', fontSize: '0.65rem', color: '#7f8c8d', lineHeight: '1.2' }}>
                                                *Password must be min 8 chars, including 1 Uppercase, 1 Number & 1 Special Char (@,#).
                                            </div>
                                        </div>
                                        <button type="submit" className="login-submit-btn" disabled={loading} style={{ marginTop: '10px', padding: '10px', fontSize: '0.95rem', opacity: loading ? 0.7 : 1 }}>
                                            {loading ? 'Registering...' : 'Register Now'}
                                        </button>
                                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '10px', color: 'var(--text-light)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', transition: '0.3s' }} onClick={() => { setView('login'); setErrorMsg(''); }} onMouseEnter={(e) => e.target.style.color = 'var(--primary-blue)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-light)'}>
                                            <ArrowLeft size={14} style={{ marginRight: '5px', pointerEvents: 'none' }} /> Back to Login
                                        </div>
                                    </form>
                                )}

                                {/* --- 3. STANDARD LOGIN VIEW --- */}
                                {view === 'login' && (
                                    <form className="login-form">
                                        
                                        {/* Academic Roles Grid */}
                                        {activeTab === 'academic' && (
                                            <div className="sub-role-container">
                                                <label className="sub-role-label">Select Designation:</label>
                                                <div className="sub-role-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                                                    <div className={`sub-role-card ${role === 'faculty' ? 'selected' : ''}`} onClick={() => setRole('faculty')}>
                                                        <BookOpen size={18} /> <span>Faculty</span>
                                                    </div>
                                                    <div className={`sub-role-card ${role === 'hod' ? 'selected' : ''}`} onClick={() => setRole('hod')}>
                                                        <Briefcase size={18} /> <span>HOD</span>
                                                    </div>
                                                    <div className={`sub-role-card ${role === 'academic_incharge' ? 'selected' : ''}`} onClick={() => setRole('academic_incharge')}>
                                                        <Award size={18} /> <span>Acad. Incharge</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {activeTab === 'admin' && (
                                            <div className="sub-role-container">
                                                <label className="sub-role-label">Select Department:</label>
                                                <div className="sub-role-grid admin-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                                    <div className={`sub-role-card ${role === 'library' ? 'selected' : ''}`} onClick={() => setRole('library')}>
                                                        <Library size={18} /> <span>Library</span>
                                                    </div>
                                                    <div className={`sub-role-card ${role === 'hostel' ? 'selected' : ''}`} onClick={() => setRole('hostel')}>
                                                        <HostelIcon size={18} /> <span>Hostel</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="input-group" style={{ marginTop: (activeTab === 'student' || activeTab === 'principal') ? '0' : '15px' }}>
                                            <label>
                                                {activeTab === 'student' ? 'Registration No. or Email' : 'Employee ID or Email'} <span style={{ color: 'red' }}>*</span>
                                            </label>
                                            <div className="input-wrapper">
                                                <User className="input-icon" size={20} />
                                                <input
                                                    type="text"
                                                    name="userId"
                                                    placeholder={activeTab === 'student' ? 'e.g., 2210512345 or email@example.com' : `e.g., EMP001 or email`}
                                                    value={credentials.userId}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="input-group">
                                            <label>Password <span style={{ color: 'red' }}>*</span></label>
                                            <div className="input-wrapper">
                                                <Lock className="input-icon" size={20} />
                                                <input
                                                    type={showLoginPwd ? "text" : "password"}
                                                    name="password"
                                                    placeholder="********"
                                                    value={credentials.password}
                                                    onChange={handleChange}
                                                    required
                                                    style={{ paddingRight: '45px' }} 
                                                />
                                                <button type="button" onClick={() => setShowLoginPwd(!showLoginPwd)} style={{ position: 'absolute', right: '15px', background: 'none', border: 'none', cursor: 'pointer', color: '#888', display: 'flex', alignItems: 'center', padding: 0 }}>
                                                    {showLoginPwd ? <EyeOff size={20} /> : <Eye size={20} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="form-options">
                                            {activeTab === 'student' ? (
                                                <span className="action-link" onClick={() => { setView('register'); setErrorMsg(''); }}>New Registration</span>
                                            ) : (
                                                <span></span>
                                            )}
                                            <span className="action-link" onClick={() => { setView('forgot'); setErrorMsg(''); setResetSent(false); }}>Forgot Password?</span>
                                        </div>

                                        <button
                                            type="button"
                                            className="login-submit-btn"
                                            disabled={loading}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleLoginSubmit(e); 
                                            }}
                                            style={{ opacity: loading ? 0.7 : 1 }}
                                        >
                                            {loading ? 'Authenticating...' : `Login`}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 34, 68, 0.7)', zIndex: 9999,
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    backdropFilter: 'blur(5px)'
                }}>
                    <div style={{
                        position: 'relative',
                        background: '#ffffff', padding: '40px 30px', borderRadius: '15px',
                        maxWidth: '450px', width: '90%', textAlign: 'center',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                        borderTop: '6px solid var(--bihar-accent)',
                        animation: 'fadeIn 0.3s ease-out'
                    }}>

                        <button onClick={closeModal} style={{
                            position: 'absolute', top: '12px', right: '12px',
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: '#888', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            padding: '6px', borderRadius: '50%', transition: '0.2s'
                        }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#e74c3c'; e.currentTarget.style.background = '#fdecea'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#888'; e.currentTarget.style.background = 'none'; }}>
                            <X size={20} />
                        </button>

                        <CheckCircle size={60} color="var(--bihar-accent)" style={{ marginBottom: '20px' }} />
                        <h3 style={{ color: 'var(--primary-blue)', marginBottom: '15px', fontSize: '1.6rem', fontWeight: '800' }}>
                            Registration Successful!
                        </h3>
                        <p style={{ color: '#555', fontSize: '1rem', lineHeight: '1.6', marginBottom: '30px' }}>
                            Your account is currently under review. Please wait for approval from your respective department. You will be able to log in once your account is verified.
                        </p>
                        <button onClick={closeModal} className="login-submit-btn" style={{ margin: 0 }}>
                            Got it, back to Login
                        </button>
                    </div>
                </div>
            )}

            <footer className="home-footer" style={{ fontSize: '0.90rem' }}>
                <div className="footer-content">
                    <div className="footer-text-center">
                        <p>&copy; 2026 GEC Sheohar. All Rights Reserved.</p>
                        <span className="dev-credit">
                            Designed & Developed by <Link to="/developers">Student Web Team</Link>
                        </span>
                    </div>
                    <div className="footer-right">
                        <div className="social-links">
                            <a href="https://www.facebook.com/share/P96conXp3siyw5HQ/" target="_blank" rel="noopener noreferrer"><Facebook size={18} /></a>
                            <a href="https://x.com/gecsheohar2023" target="_blank" rel="noopener noreferrer"><Twitter size={18} /></a>
                            <a href="https://www.linkedin.com/in/government-engineering-college-sheohar-8a27262a8" target="_blank" rel="noopener noreferrer"><Linkedin size={18} /></a>
                            <a href="https://www.instagram.com/gecsheohar2019" target="_blank" rel="noopener noreferrer"><Instagram size={18} /></a>
                            <a href="https://youtube.com/@gec_sheohar" target="_blank" rel="noopener noreferrer"><Youtube size={18} /></a>
                        </div>
                    </div>
                </div>
            </footer>

        </div>
    );
};

export default Login;
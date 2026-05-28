import React from 'react';
import Navbar from '../components/Navbar';
import PageSidebar from '../components/PageSidebar';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, Facebook, Twitter, Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Administration = () => {
    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a>
                    <span>/</span> <span>About Us</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Administration</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">

                    <PageSidebar menuType="about" />

                    <main className="page-main-content">
                        <h2 className="page-title">Administration</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>The administrative setup of Government Engineering College, Sheohar ensures smooth functioning, academic excellence, and overall development of the institution. Our dedicated team of administrators works tirelessly to provide a conducive environment for learning and growth.</p>

                            <h3 style={{ color: 'var(--primary-blue)', borderBottom: '2px solid #eee', paddingBottom: '10px', marginTop: '40px' }}>Key Administrators</h3>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>

                                {/* Admin Card 1 */}
                                <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
                                    {/* --- IMAGE ADDED HERE --- */}
                                    {/* We keep the container styling but remove 'display: flex', 'align-items', 'justify-content' and padding so the image fills the space */}
                                    <div style={{ width: '80px', height: '80px', background: '#f5f7fa', borderRadius: '50%', margin: '0 auto 15px auto', overflow: 'hidden', border: '2px solid #eaeaea' }}>
                                        <img
                                            src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714133/principal-sir_cfkewp.jpg"
                                            alt="Dr. Keshavendra Choudhary"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            /* Fallback if image fails to load */
                                            onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/80?text=No+Image" }}
                                        />
                                    </div>
                                    <h4 style={{ margin: '0 0 5px 0', color: 'var(--primary-blue)' }}>Dr. Keshavendra Choudhary</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 'bold', textAlign: 'center', color: 'var(--bihar-accent)' }}>Principal</p>
                                </div>

                                {/* Admin Card 2 */}
                                <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
                                    {/* --- IMAGE ADDED HERE --- */}
                                    <div style={{ width: '80px', height: '80px', background: '#f5f7fa', borderRadius: '50%', margin: '0 auto 15px auto', overflow: 'hidden', border: '2px solid #eaeaea' }}>
                                        <img
                                            src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714143/shahadat-sir_unwmti.jpg"
                                            alt="Dr. Shahadat Hussain"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/80?text=No+Image" }}
                                        />
                                    </div>
                                    <h4 style={{ margin: '0 0 5px 0', color: 'var(--primary-blue)' }}>Dr. Shahadat Hussain</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 'bold', textAlign: 'center', color: 'var(--bihar-accent)' }}>Academic & Admission In-Charge</p>
                                </div>

                                {/* Admin Card 3 */}
                                <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
                                    {/* --- IMAGE ADDED HERE --- */}
                                    <div style={{ width: '80px', height: '80px', background: '#f5f7fa', borderRadius: '50%', margin: '0 auto 15px auto', overflow: 'hidden', border: '2px solid #eaeaea' }}>
                                        <img
                                            src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714132/chandan-sir_mfgozs.jpg" // Put actual filename here
                                            alt="Dr. Chandan Kumar"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/80?text=No+Image" }}
                                        />
                                    </div>
                                    <h4 style={{ margin: '0 0 5px 0', color: 'var(--primary-blue)' }}>Dr. Chandan Kumar</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 'bold', textAlign: 'center', color: 'var(--bihar-accent)' }}>Registrar In-Charge</p>
                                </div>


                                {/* Admin Card 4 */}
                                <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
                                    {/* --- IMAGE ADDED HERE --- */}
                                    <div style={{ width: '80px', height: '80px', background: '#f5f7fa', borderRadius: '50%', margin: '0 auto 15px auto', overflow: 'hidden', border: '2px solid #eaeaea' }}>
                                        <img
                                            src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714132/avinash-sir_o8padf.jpg" // Put actual filename here
                                            alt="Prof. Avinash Kumar"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/80?text=No+Image" }}
                                        />
                                    </div>
                                    <h4 style={{ margin: '0 0 5px 0', color: 'var(--primary-blue)' }}>Prof. Avinash Kumar</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 'bold', textAlign: 'center', color: 'var(--bihar-accent)' }}>Examinations In-Charge</p>
                                </div>

                            </div>
                        </div>
                    </main>
                </div>
            </section>

            <footer className="home-footer">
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

export default Administration;
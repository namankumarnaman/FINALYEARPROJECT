import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Facebook, Twitter, Linkedin, Instagram, Youtube, Trophy, Target } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const SportsFacilities = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Sports Facilities</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="facilities" />

                    <main className="page-main-content">
                        <h2 className="page-title">Sports Facilities</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>At GEC Sheohar, we believe in the holistic development of our students. Our campus is equipped with excellent indoor and outdoor sports facilities to encourage physical fitness, teamwork, and sportsmanship.</p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginTop: '30px' }}>
                                {/* Outdoor Sports */}
                                <div style={{ background: '#fff', padding: '25px', borderRadius: '8px', borderTop: '4px solid var(--primary-blue)', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                                        <div style={{ background: '#f5f7fa', padding: '10px', borderRadius: '50%' }}><Trophy color="var(--primary-blue)"/></div>
                                        <h3 style={{ margin: 0, color: 'var(--primary-blue)' }}>Outdoor Sports</h3>
                                    </div>
                                    <ul style={{ paddingLeft: '20px', margin: 0 }}>
                                        <li style={{ marginBottom: '8px' }}>Large Cricket & Football Ground</li>
                                        <li style={{ marginBottom: '8px' }}>Volleyball Courts</li>
                                        <li style={{ marginBottom: '8px' }}>Basketball Court</li>
                                        <li style={{ marginBottom: '8px' }}>Athletics Track</li>
                                    </ul>
                                </div>

                                {/* Indoor Sports */}
                                <div style={{ background: '#fff', padding: '25px', borderRadius: '8px', borderTop: '4px solid var(--bihar-accent)', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                                        <div style={{ background: '#fff4eb', padding: '10px', borderRadius: '50%' }}><Target color="var(--bihar-accent)"/></div>
                                        <h3 style={{ margin: 0, color: 'var(--bihar-accent)' }}>Indoor Sports</h3>
                                    </div>
                                    <ul style={{ paddingLeft: '20px', margin: 0 }}>
                                        <li style={{ marginBottom: '8px' }}>Table Tennis Tables</li>
                                        <li style={{ marginBottom: '8px' }}>Badminton Courts</li>
                                        <li style={{ marginBottom: '8px' }}>Chess & Carrom Boards</li>
                                        <li style={{ marginBottom: '8px' }}>Dedicated Indoor Activity Room</li>
                                    </ul>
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

export default SportsFacilities;
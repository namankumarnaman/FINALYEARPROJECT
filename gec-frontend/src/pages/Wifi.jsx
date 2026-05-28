import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Wifi as WifiIcon, ShieldCheck, Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Wifi = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Campus Wi-Fi</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="facilities" />

                    <main className="page-main-content">
                        <h2 className="page-title">Campus Wi-Fi</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>GEC Sheohar is a fully Wi-Fi-enabled campus. We provide seamless, high-speed wireless internet connectivity across the academic blocks, library, computer centers, and hostels to facilitate uninterrupted learning and research.</p>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '30px' }}>
                                <div style={{ background: '#f8faff', padding: '25px', borderRadius: '8px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                                    <WifiIcon size={40} color="var(--primary-blue)" style={{ marginBottom: '15px' }} />
                                    <h4 style={{ margin: '0 0 10px 0', color: 'var(--primary-blue)' }}>High-Speed Connectivity</h4>
                                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Powered by a 1 Gbps dedicated leased line ensuring fast downloads and smooth online classes.</p>
                                </div>
                                <div style={{ background: '#fff4eb', padding: '25px', borderRadius: '8px', border: '1px solid #f3d8c1', textAlign: 'center' }}>
                                    <ShieldCheck size={40} color="var(--bihar-accent)" style={{ marginBottom: '15px' }} />
                                    <h4 style={{ margin: '0 0 10px 0', color: 'var(--bihar-accent)' }}>Secure Network</h4>
                                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Enterprise-grade firewall and secure individual login credentials provided to all active students and faculty.</p>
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

export default Wifi;
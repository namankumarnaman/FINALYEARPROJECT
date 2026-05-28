import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, FileText, Download, Eye, Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const PlacementBrochure = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>T&P Cell</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Placement Brochure</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="placement" />

                    <main className="page-main-content">
                        <h2 className="page-title">Placement Brochure</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>The Placement Brochure provides a comprehensive overview of Government Engineering College, Sheohar. It includes details about our academic programs, faculty, infrastructure, student demographics, and our past placement records.</p>
                            
                            <p>We invite esteemed organizations and recruiters to download our brochure to understand the potential and caliber of our students.</p>

                            <div style={{ background: '#f8faff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '30px', marginTop: '30px', textAlign: 'center' }}>
                                <FileText size={60} color="var(--primary-blue)" style={{ marginBottom: '15px' }} />
                                <h3 style={{ margin: '0 0 10px 0', color: 'var(--primary-blue)' }}>GEC Sheohar Placement Brochure 2025-26</h3>
                                <p style={{ color: '#666', marginBottom: '25px' }}>PDF Format | Size: 4.5 MB</p>
                                
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap' }}>
                                    <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bihar-accent)', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', transition: '0.3s' }}>
                                        <Download size={20} /> Download Brochure
                                    </button>
                                    <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', color: 'var(--primary-blue)', border: '2px solid var(--primary-blue)', padding: '10px 25px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', transition: '0.3s' }}>
                                        <Eye size={20} /> View Online
                                    </button>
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

export default PlacementBrochure;
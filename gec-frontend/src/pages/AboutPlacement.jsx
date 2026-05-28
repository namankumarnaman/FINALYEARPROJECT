import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
// Social media icons add kiye gaye hain
import { Home as HomeIcon, TrendingUp, Users as UsersIcon, Building, Facebook, Twitter, Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const AboutPlacement = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>T&P Cell</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>About Placement</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="placement" />

                    <main className="page-main-content">
                        <h2 className="page-title">Training & Placement Cell</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>The Training and Placement (T&P) Cell of GEC Sheohar acts as a bridge between the academic curriculum and the industry requirements. We actively organize workshops, seminars, and training programs to enhance the employability of our students.</p>

                            {/* Professional Stats Row - NOW PERFECTLY CENTERED */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginTop: '30px', marginBottom: '30px' }}>

                                {/* Box 1 */}
                                <div style={{ background: '#eef2ff', padding: '20px', borderRadius: '8px', border: '1px solid #d0d7f3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                    <TrendingUp size={30} color="var(--primary-blue)" style={{ marginBottom: '10px' }} />
                                    <h3 style={{ margin: 0, color: 'var(--primary-blue)', fontSize: '1.8rem', textAlign: 'center' }}>75%</h3>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem', fontWeight: '600', textAlign: 'center' }}>Placement Rate</p>
                                </div>

                                {/* Box 2 */}
                                <div style={{ background: '#fff4eb', padding: '20px', borderRadius: '8px', border: '1px solid #f3d8c1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                    <Building size={30} color="var(--bihar-accent)" style={{ marginBottom: '10px' }} />
                                    <h3 style={{ margin: 0, color: 'var(--bihar-accent)', fontSize: '1.8rem', textAlign: 'center' }}>10+</h3>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem', fontWeight: '600', textAlign: 'center' }}>Visiting Companies</p>
                                </div>

                                {/* Box 3 */}
                                <div style={{ background: '#ebfdf2', padding: '20px', borderRadius: '8px', border: '1px solid #bdf1d2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                    <UsersIcon size={30} color="#27ae60" style={{ marginBottom: '10px' }} />
                                    <h3 style={{ margin: 0, color: '#27ae60', fontSize: '1.8rem', textAlign: 'center' }}>5 LPA</h3>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem', fontWeight: '600', textAlign: 'center' }}>Highest Package</p>
                                </div>

                            </div>
                        </div>
                    </main>
                </div>
            </section>

            {/* --- FOOTER ADDED HERE --- */}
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

export default AboutPlacement;
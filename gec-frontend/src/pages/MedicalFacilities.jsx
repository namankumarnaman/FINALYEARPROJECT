import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Activity, Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const MedicalFacilities = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Medical Facilities</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="facilities" />

                    <main className="page-main-content">
                        <h2 className="page-title">Medical Facilities</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>The health and well-being of our students and staff are of utmost priority. GEC Sheohar has a dedicated Medical Room on campus equipped with basic healthcare facilities and first aid to handle emergencies.</p>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', background: '#f8faff', padding: '25px', borderRadius: '8px', borderLeft: '4px solid #e74c3c', marginTop: '30px' }}>
                                <div style={{ background: '#fadbd8', padding: '15px', borderRadius: '50%', color: '#e74c3c' }}>
                                    <Activity size={40} />
                                </div>
                                <div>
                                    <h3 style={{ margin: '0 0 10px 0', color: '#e74c3c' }}>24/7 Emergency Support</h3>
                                    <p style={{ margin: 0 }}>An ambulance is available on campus 24x7 to transport students to the nearest hospital in case of serious medical emergencies. A visiting doctor is also available during specific hours for routine check-ups.</p>
                                </div>
                            </div>

                            <h3 style={{ marginTop: '40px', color: 'var(--primary-blue)' }}>Available Services</h3>
                            <ul>
                                <li>Primary First Aid and Medication</li>
                                <li>Regular Health Check-up Camps</li>
                                <li>24/7 Ambulance Service</li>
                                <li>Tie-ups with nearby multi-specialty hospitals</li>
                            </ul>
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

export default MedicalFacilities;
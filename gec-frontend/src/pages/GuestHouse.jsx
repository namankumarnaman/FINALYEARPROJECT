import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Building,Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const GuestHouse = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Guest House</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="facilities" />

                    <main className="page-main-content">
                        <h2 className="page-title">Campus Guest House</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>The college maintains a well-furnished Guest House within the campus premises. It is primarily meant for accommodating official guests, visiting faculty, external examiners, and parents/guardians of students.</p>

                            <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', padding: '30px', marginTop: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                                <h3 style={{ margin: '0 0 20px 0', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Building /> Amenities Provided
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div style={{ padding: '15px', background: '#f5f7fa', borderRadius: '6px' }}>✔️ Air-Conditioned Rooms</div>
                                    <div style={{ padding: '15px', background: '#f5f7fa', borderRadius: '6px' }}>✔️ 24/7 Power Backup</div>
                                    <div style={{ padding: '15px', background: '#f5f7fa', borderRadius: '6px' }}>✔️ Wi-Fi Connectivity</div>
                                    <div style={{ padding: '15px', background: '#f5f7fa', borderRadius: '6px' }}>✔️ Room Service & Dining</div>
                                </div>
                                <p style={{ marginTop: '20px', fontSize: '0.9rem', color: '#e74c3c', fontWeight: 'bold' }}>
                                    * Note: Rooms are subject to availability and require prior booking through the college administration.
                                </p>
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

export default GuestHouse;
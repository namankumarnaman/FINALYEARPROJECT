import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon , Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const ComputerCenter = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Computer Center</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="facilities" /> {/* menuType "facilities" hai */}

                    <main className="page-main-content">
                        <h2 className="page-title">Computer Center</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <img src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714155/computer-lab_lhdxku.jpg" alt="Computer Center" style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '8px', marginBottom: '20px' }} />

                            <p>The Central Computer Center at GEC Sheohar is a state-of-the-art facility designed to cater to the computational needs of students, faculty, and researchers. It is equipped with high-performance desktop computers, high-speed internet, and the latest software development tools.</p>

                            <h3 style={{ color: 'var(--primary-blue)', marginTop: '30px' }}>Key Highlights</h3>
                            <ul>
                                <li>Over 150+ latest generation Desktop PCs.</li>
                                <li>High-speed 1 Gbps leased line internet connection.</li>
                                <li>Fully air-conditioned labs with uninterrupted power supply (UPS).</li>
                                <li>Equipped with CAD, MATLAB, and modern coding environments.</li>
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
export default ComputerCenter;
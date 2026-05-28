import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Dumbbell,Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Gymnasium = () => {
    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Gymnasium</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="facilities" />

                    <main className="page-main-content">
                        <h2 className="page-title">Gymnasium</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                                <div style={{ background: 'var(--bihar-accent)', padding: '15px', borderRadius: '8px', color: 'white' }}>
                                    <Dumbbell size={40} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, color: 'var(--primary-blue)' }}>Fitness Center</h3>
                                    <p style={{ margin: 0, color: '#666' }}>Stay Fit, Stay Healthy</p>
                                </div>
                            </div>

                            <p>To promote a healthy lifestyle among students, GEC Sheohar features a modern gymnasium equipped with the latest fitness and weight training equipment. The gym is accessible to students during morning and evening hours.</p>

                            <h3 style={{ marginTop: '30px', color: 'var(--primary-blue)' }}>Equipment Available</h3>
                            <ul>
                                <li>Treadmills and Elliptical Trainers</li>
                                <li>Stationary Bicycles</li>
                                <li>Multi-Gym Station</li>
                                <li>Free Weights (Dumbbells & Barbells)</li>
                                <li>Bench Press & Squat Racks</li>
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

export default Gymnasium;
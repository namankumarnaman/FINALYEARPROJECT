import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Facebook, Twitter, Linkedin, Instagram, Youtube, Download, Loader2 } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

const Syllabus = () => {
    const [syllabi, setSyllabi] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch live syllabus from database (Public API)
    useEffect(() => {
        const fetchSyllabi = async () => {
            try {
                // FIXED: Pointing to the correct incharge route
                const res = await axios.get(`${API_URL}/incharge/syllabus`);
                setSyllabi(res.data || []);
            } catch (error) {
                console.error("Error fetching syllabus:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSyllabi();
    }, []);

    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <Link to="/" className="breadcrumb-link">Home</Link>
                    <span>/</span> <span>Academics</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Syllabus</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="academics" />

                    <main className="page-main-content">
                        <h2 className="page-title">B.Tech Syllabus (BEU)</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>The curriculum and syllabus are prescribed by Bihar Engineering University (BEU), Patna. Students can download the official syllabus for their respective semesters below.</p>

                            <div style={{ marginTop: '30px' }}>
                                {loading ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-blue)' }}>
                                        <Loader2 className="animate-spin" size={24} /> Loading latest syllabus...
                                    </div>
                                ) : syllabi.length === 0 ? (
                                    <p style={{ color: '#666', fontStyle: 'italic', background: '#f9fafb', padding: '15px', borderRadius: '8px' }}>No syllabus uploaded yet.</p>
                                ) : (
                                    syllabi.map((syl, idx) => (
                                        <div key={syl._id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', background: '#fff', border: '1px solid #eaeaea', borderLeft: '4px solid var(--primary-blue)', borderRadius: '6px', marginBottom: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', transition: 'transform 0.2s ease' }}>
                                            
                                            {/* Title */}
                                            <h4 style={{ margin: 0, color: 'var(--text-dark)', fontWeight: '600', fontSize: '1.1rem' }}>
                                                {syl.branch} - Semester {syl.semester} Syllabus
                                            </h4>
                                            
                                            {/* Download Button */}
                                            <a 
                                                href={syl.fileUrl} 
                                                download 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bihar-accent)', color: 'white', textDecoration: 'none', border: 'none', padding: '10px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.95rem', transition: 'background 0.3s ease' }}
                                            >
                                                <Download size={18} /> Download
                                            </a>
                                        </div>
                                    ))
                                )}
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

export default Syllabus;
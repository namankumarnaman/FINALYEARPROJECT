import React from 'react';
import Navbar from '../components/Navbar';
import PageSidebar from '../components/PageSidebar';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, Trophy,Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const GateRecord = () => {
    const gateAchievers = [
        { name: "Vikash Kumar", branch: "CSE(DATA SCIENCE)", year: "2026", rank: "AIR 47720" },
        { name: "Krishan Kumar", branch: "CSE(DATA SCIENCE)", year: "2026", rank: "AIR 58836" },
        { name: "NA", branch: "Electrical Engg", year: "2025", rank: "AIR NA" },
        { name: "NA", branch: "Mechanical Engg", year: "2025", rank: "AIR NA" },
    ];

    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>T&P Cell</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>GATE Record</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="placement" />

                    <main className="page-main-content">
                        <h2 className="page-title">GATE Achievements</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', background: '#fff4eb', padding: '20px', borderRadius: '8px', borderLeft: '4px solid var(--bihar-accent)' }}>
                                <Trophy size={40} color="var(--bihar-accent)" />
                                <div>
                                    <h3 style={{ margin: 0, color: 'var(--bihar-accent)' }}>Excellence in Competitive Exams</h3>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem' }}>Our students consistently perform exceptionally well in the Graduate Aptitude Test in Engineering (GATE), securing admissions in IITs, NITs, and prestigious PSUs.</p>
                                </div>
                            </div>

                            <h3 style={{ marginTop: '40px', color: 'var(--primary-blue)' }}>Top Performers</h3>
                            <div style={{ overflowX: 'auto', marginTop: '20px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #eaeaea' }}>
                                    <thead>
                                        <tr style={{ background: 'var(--primary-blue)', color: 'white', textAlign: 'left' }}>
                                            <th style={{ padding: '15px' }}>Student Name</th>
                                            <th style={{ padding: '15px' }}>Branch</th>
                                            <th style={{ padding: '15px' }}>Passing Year</th>
                                            <th style={{ padding: '15px' }}>GATE Rank</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {gateAchievers.map((student, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid #eaeaea', background: idx % 2 === 0 ? '#fcfcfc' : '#fff' }}>
                                                <td style={{ padding: '15px', fontWeight: '600' }}>{student.name}</td>
                                                <td style={{ padding: '15px' }}>{student.branch}</td>
                                                <td style={{ padding: '15px' }}>{student.year}</td>
                                                <td style={{ padding: '15px', color: 'var(--bihar-accent)', fontWeight: 'bold' }}>{student.rank}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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

export default GateRecord;
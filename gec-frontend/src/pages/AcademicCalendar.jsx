import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Download, Calendar, Loader2, Facebook, Twitter, Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const AcademicCalendar = () => {
    const [events, setEvents] = useState([]);
    const [pdfUrl, setPdfUrl] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get("http://127.0.0.1:5000/api/incharge/calendar")
            .then(res => {
                setEvents(res.data.events);
                setPdfUrl(res.data.pdfUrl);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to load calendar", err);
                setLoading(false);
            });
    }, []);

    const handleDownload = () => {
        if(pdfUrl) {
            window.open(pdfUrl, '_blank');
        } else {
            alert("Official PDF has not been uploaded by the administration yet.");
        }
    };

    return (
        <div className="home-container">
            <Navbar />
            
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a>
                    <span>/</span> <span>Academics</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Academic Calendar</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="academics" />

                    <main className="page-main-content">
                        <h2 className="page-title">Academic Calendar</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            {/* DYNAMIC PDF DOWNLOAD BOX */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8faff', padding: '25px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                                <div>
                                    <h3 style={{ margin: '0 0 5px 0', color: 'var(--primary-blue)' }}>Current Academic Session</h3>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#666' }}>Download the officially uploaded BEU Academic Calendar</p>
                                </div>
                                <button 
                                    onClick={handleDownload} 
                                    style={{ 
                                        display: 'flex', alignItems: 'center', gap: '8px', 
                                        background: pdfUrl ? 'var(--primary-blue)' : '#94a3b8', 
                                        color: 'white', border: 'none', padding: '12px 20px', 
                                        borderRadius: '6px', cursor: pdfUrl ? 'pointer' : 'not-allowed', 
                                        fontWeight: 'bold' 
                                    }}
                                >
                                    <Download size={18} /> {pdfUrl ? "Download PDF" : "PDF Unavailable"}
                                </button>
                            </div>

                            <h4 style={{ color: 'var(--text-dark)', borderBottom: '2px solid #eee', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Calendar color="var(--bihar-accent)" size={24}/> Upcoming Events & Holidays
                            </h4>
                            
                            {/* DYNAMIC EVENTS LIST */}
                            {loading ? (
                                <div style={{textAlign: 'center', padding: '40px'}}><Loader2 className="animate-spin" size={30} color="var(--primary-blue)" /></div>
                            ) : events.length === 0 ? (
                                <p style={{ color: '#666' }}>No events scheduled by administration currently.</p>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9', color: '#333' }}>
                                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Date</th>
                                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Event/Holiday</th>
                                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Type</th>
                                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Day</th>
                                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Duration</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {events.map((ev, index) => (
                                            <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                                                <td style={{ padding: '12px', color: 'var(--primary-blue)', fontWeight: 'bold' }}>{ev.displayDate || new Date(ev.date).toLocaleDateString()}</td>
                                                <td style={{ padding: '12px', fontWeight: '500' }}>{ev.title}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span style={{ background: '#f1f5f9', color: '#64748b', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>{ev.type}</span>
                                                </td>
                                                <td style={{ padding: '12px', color: '#555' }}>{ev.day}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>{ev.duration}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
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

export default AcademicCalendar;
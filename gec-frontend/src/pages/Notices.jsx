import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, Megaphone, Calendar, FileText, Download, Newspaper, Facebook, Twitter, Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Notices = () => {
    const [activeTab, setActiveTab] = useState('All');
    
    // DYNAMIC STATES
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);

    // FETCH DATA
    useEffect(() => {
        const fetchNotices = async () => {
            try {
                // Backend se public notices la rahe hain
                const res = await axios.get('http://127.0.0.1:5000/api/notice/public');
                setNotices(res.data);
            } catch (err) {
                console.error("Failed to load notices:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchNotices();
    }, []);

    // Filter logic based on active tab and category mapped from Database
    const filteredNotices = activeTab === 'All'
        ? notices
        : notices.filter(notice => notice.category === activeTab);

    // Dynamic icon selection function
    const getIcon = (type) => {
        if (type === 'Tender') return <FileText size={24} color="#e67e22" />;
        if (type === 'News') return <Newspaper size={24} color="#27ae60" />;
        return <Megaphone size={24} color="var(--primary-blue)" />;
    };

    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <Link to="/" className="breadcrumb-link">Home</Link> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Notices & Announcements</span>
                </div>
            </div>

            <section className="inner-page-section" style={{ maxWidth: '1000px', margin: '0 auto', minHeight: '60vh' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h2 className="page-title">Notices, News & Tenders</h2>
                    <div className="title-underline" style={{ margin: '0 auto' }}></div>
                </div>

                {/* Filter Tabs */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '30px', justifyContent: 'center' }}>
                    {['All', 'Notice', 'Tender', 'News', 'Placement', 'Award'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                padding: '10px 20px',
                                border: 'none',
                                borderRadius: '30px',
                                background: activeTab === tab ? 'var(--primary-blue)' : '#f0f0f0',
                                color: activeTab === tab ? 'white' : '#333',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                transition: '0.3s'
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Notices List */}
                <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                    {loading ? (
                        <div style={{ padding: '50px', textAlign: 'center', color: '#888' }}>Loading updates...</div>
                    ) : filteredNotices.length > 0 ? (
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {filteredNotices.map((item, index) => (
                                <li key={item._id} style={{ padding: '20px', borderBottom: index !== filteredNotices.length - 1 ? '1px solid #eaeaea' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: '0.3s' }} onMouseOver={e => e.currentTarget.style.background = '#f9fbff'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>

                                    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                                        {/* Dynamic Icon */}
                                        <div style={{ background: '#f5f7fa', padding: '15px', borderRadius: '50%' }}>
                                            {getIcon(item.category)}
                                        </div>

                                        <div>
                                            <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', color: '#333', lineHeight: '1.4' }}>
                                                {item.title}
                                                {item.isNewBadge && <span style={{ background: '#e74c3c', color: 'white', fontSize: '0.7rem', padding: '3px 8px', borderRadius: '12px', marginLeft: '10px', verticalAlign: 'middle' }}>NEW</span>}
                                            </h4>
                                            
                                            {item.description && (
                                                <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#555' }}>
                                                    {item.description}
                                                </p>
                                            )}

                                            <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem', color: '#666' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <Calendar size={14} /> 
                                                    {new Date(item.date || item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </span>
                                                <span style={{ background: '#eee', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                    {item.category}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* FIX: Target Blank and href direct to Cloudinary URL */}
                                    {item.fileUrl && (
                                        <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                                            <button style={{ background: 'transparent', border: '1px solid var(--bihar-accent)', color: 'var(--bihar-accent)', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', minWidth: '90px', justifyContent: 'center', transition: '0.2s' }}>
                                                <Download size={16} /> PDF
                                            </button>
                                        </a>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div style={{ padding: '50px', textAlign: 'center', color: '#888' }}>
                            <p>No records found for this category.</p>
                        </div>
                    )}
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

export default Notices;
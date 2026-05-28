import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Facebook, Twitter, Linkedin, Instagram, Youtube, Newspaper, Loader2, AlertCircle } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const MediaGallery = () => {
    const [coverages, setCoverages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH DYNAMIC MEDIA COVERAGE FROM API
    useEffect(() => {
        const fetchCoverages = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:5000/api/cms/gallery/media-coverages');
                setCoverages(res.data);
            } catch (err) {
                console.error("Failed to load media coverages", err);
                setError("Failed to load media coverages. Please try again later.");
            } finally {
                setLoading(false);
            }
        };
        fetchCoverages();
    }, []);

    return (
        <div className="home-container">
            <Navbar />
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Gallery</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Media Coverages</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="gallery" />

                    <main className="page-main-content">
                        <h2 className="page-title">Media Coverages</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>GEC Sheohar frequently features in local and national news for its academic milestones, technical events, and administrative achievements. Explore our recent press releases and media clippings below.</p>

                            {loading ? (
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '50px', color: 'var(--primary-blue)' }}>
                                    <Loader2 className="animate-spin" size={32} /> <span style={{ marginLeft: '10px', fontWeight: '600' }}>Loading Coverages...</span>
                                </div>
                            ) : error ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fef2f2', color: '#ef4444', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
                                    <AlertCircle size={20} /> {error}
                                </div>
                            ) : coverages.length === 0 ? (
                                <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>No media coverages published yet.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '30px' }}>
                                    {coverages.map((item, idx) => (
                                        <div key={item._id || idx} style={{ display: 'flex', gap: '20px', padding: '20px', background: idx % 2 === 0 ? '#f8faff' : '#fff4eb', border: `1px solid ${idx % 2 === 0 ? 'var(--border-color)' : '#f3d8c1'}`, borderRadius: '8px' }}>
                                            <div style={{ background: idx % 2 === 0 ? 'var(--primary-blue)' : 'var(--bihar-accent)', color: 'white', padding: '15px', borderRadius: '8px', height: 'fit-content' }}>
                                                <Newspaper size={30} />
                                            </div>
                                            <div>
                                                <h3 style={{ margin: '0 0 10px 0', color: idx % 2 === 0 ? 'var(--primary-blue)' : 'var(--bihar-accent)' }}>
                                                    {item.title} {item.publisher && `- ${item.publisher}`}
                                                </h3>
                                                <p style={{ margin: '0 0 10px 0', fontSize: '0.95rem' }}>{item.description}</p>
                                                <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                                                    Published on: {new Date(item.date).toLocaleDateString()}
                                                </span>
                                                {item.link && (
                                                    <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: '#0284c7', fontWeight: 'bold', textDecoration: 'underline' }}>Read Full Article</a>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </section>

            <footer className="home-footer">
                <div className="footer-content">
                    <div className="footer-text-center">
                        <p>&copy; 2026 GEC Sheohar. All Rights Reserved.</p>
                        <span className="dev-credit">Designed & Developed by <Link to="/developers">Student Web Team</Link></span>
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

export default MediaGallery;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, PlayCircle, X, Facebook, Twitter, Linkedin, Instagram, Youtube, Loader2, AlertCircle } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const VideoGallery = () => {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedVideo, setSelectedVideo] = useState(null);

    // FETCH DYNAMIC VIDEOS FROM API
    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:5000/api/cms/gallery/videos');
                // Backend should return array of objects: { youtubeId: '...', title: '...' }
                setVideos(res.data);
            } catch (err) {
                console.error("Failed to load videos", err);
                setError("Failed to load video gallery. Please try again later.");
            } finally {
                setLoading(false);
            }
        };
        fetchVideos();
    }, []);

    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Gallery</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Video Galleries</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="gallery" />

                    <main className="page-main-content">
                        <h2 className="page-title">Video Galleries</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>Watch the highlights of various events at Government Engineering College, Sheohar.</p>

                            {loading ? (
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '50px', color: 'var(--primary-blue)' }}>
                                    <Loader2 className="animate-spin" size={32} /> <span style={{ marginLeft: '10px', fontWeight: '600' }}>Loading Videos...</span>
                                </div>
                            ) : error ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fef2f2', color: '#ef4444', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
                                    <AlertCircle size={20} /> {error}
                                </div>
                            ) : videos.length === 0 ? (
                                <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>No videos available in the gallery yet.</p>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px', marginTop: '30px' }}>
                                    {videos.map((vid) => (
                                        <div key={vid._id || vid.youtubeId} className="video-card" style={{ background: '#fff', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #eaeaea' }}>
                                            <div
                                                onClick={() => setSelectedVideo(vid.youtubeId)}
                                                style={{ position: 'relative', height: '180px', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                            >
                                                <img
                                                    src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                                                    alt={vid.title}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: '0.85' }}
                                                />
                                                <div style={{ position: 'absolute', backgroundColor: 'rgba(0,0,0,0.2)', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <PlayCircle size={50} color="white" />
                                                </div>
                                            </div>
                                            <div style={{ padding: '15px' }}>
                                                <h4 style={{ margin: 0, color: '#333', fontSize: '0.95rem', fontWeight: '600', lineHeight: '1.4' }}>{vid.title}</h4>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </section>

            {/* Video Player Modal */}
            {selectedVideo && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
                    <button onClick={() => setSelectedVideo(null)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                        <X size={40} />
                    </button>
                    <div style={{ width: '100%', maxWidth: '900px', aspectRatio: '16/9' }}>
                        <iframe
                            width="100%" height="100%"
                            src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1`}
                            title="YouTube video player" frameBorder="0" allowFullScreen
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            style={{ borderRadius: '12px' }}
                        ></iframe>
                    </div>
                </div>
            )}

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

export default VideoGallery;
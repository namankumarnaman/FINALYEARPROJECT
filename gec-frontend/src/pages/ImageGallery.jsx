import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, ChevronLeft, ChevronRight, X, Facebook, Twitter, Linkedin, Instagram, Youtube, Loader2, AlertCircle } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const ImageGallery = () => {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedImgIndex, setSelectedImgIndex] = useState(null);
    
    // NEW STATE FOR EVENT FILTERING
    const [selectedAlbum, setSelectedAlbum] = useState('All Albums');

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:5000/api/cms/gallery/images');
                // Backend se hum array expect kar rahe hain jisme { url: string, album: string } hoga
                setImages(res.data); 
            } catch (err) {
                console.error("Failed to load images", err);
                setError("Failed to load gallery images. Please try again later.");
            } finally {
                setLoading(false);
            }
        };
        fetchImages();
    }, []);

    // Get unique album names from the images array
    const albumsList = ['All Albums', ...new Set(images.map(img => img.album || 'General Campus'))];

    // Filter images based on selected drop-down
    const filteredImages = selectedAlbum === 'All Albums' 
        ? images 
        : images.filter(img => (img.album || 'General Campus') === selectedAlbum);

    // Lightbox Controls
    const openLightbox = (index) => setSelectedImgIndex(index);
    const closeLightbox = () => setSelectedImgIndex(null);

    const showNext = (e) => {
        e.stopPropagation();
        setSelectedImgIndex((prev) => (prev === filteredImages.length - 1 ? 0 : prev + 1));
    };

    const showPrev = (e) => {
        e.stopPropagation();
        setSelectedImgIndex((prev) => (prev === 0 ? filteredImages.length - 1 : prev - 1));
    };

    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Gallery</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Image Galleries</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="gallery" />

                    <main className="page-main-content">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                            <h2 className="page-title" style={{ margin: 0 }}>Campus Life & Events</h2>
                            
                            {/* EVENT SELECTION DROPDOWN */}
                            {!loading && albumsList.length > 1 && (
                                <select 
                                    value={selectedAlbum} 
                                    onChange={(e) => setSelectedAlbum(e.target.value)}
                                    style={{ padding: '8px 15px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 'bold', color: 'var(--primary-blue)', outline: 'none', cursor: 'pointer', background: '#f8fafc' }}
                                >
                                    {albumsList.map((albumName, index) => (
                                        <option key={index} value={albumName}>{albumName}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>Explore the vibrant campus life, state-of-the-art infrastructure, cultural festivals, and technical events of Government Engineering College, Sheohar.</p>

                            {loading ? (
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '50px', color: 'var(--primary-blue)' }}>
                                    <Loader2 className="animate-spin" size={32} /> <span style={{ marginLeft: '10px', fontWeight: '600' }}>Loading Gallery...</span>
                                </div>
                            ) : error ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fef2f2', color: '#ef4444', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
                                    <AlertCircle size={20} /> {error}
                                </div>
                            ) : filteredImages.length === 0 ? (
                                <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>No images available for this event.</p>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px', marginTop: '30px' }}>
                                    {filteredImages.map((imgObj, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => openLightbox(idx)}
                                            style={{ position: 'relative', height: '200px', borderRadius: '8px', overflow: 'hidden', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', background: '#f0f0f0' }}
                                        >
                                            <img
                                                src={imgObj.url || imgObj.imageUrl || imgObj}
                                                alt={`Gallery Event ${idx + 1}`}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: '0.4s' }}
                                                onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                                onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = "https://via.placeholder.com/500x300?text=Image+Not+Found";
                                                }}
                                            />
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

            {/* --- LIGHTBOX MODAL --- */}
            {selectedImgIndex !== null && (
                <div
                    style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}
                    onClick={closeLightbox}
                >
                    <button onClick={closeLightbox} style={{ position: 'absolute', top: '25px', right: '35px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', padding: '10px', color: 'white', cursor: 'pointer', display: 'flex' }}>
                        <X size={30} />
                    </button>
                    <button onClick={showPrev} style={{ position: 'absolute', left: '30px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', padding: '15px', color: 'white', cursor: 'pointer', display: 'flex' }}>
                        <ChevronLeft size={35} />
                    </button>

                    <div style={{position: 'relative', maxWidth: '85vw', maxHeight: '85vh'}}>
                        <img
                            src={filteredImages[selectedImgIndex].url || filteredImages[selectedImgIndex].imageUrl || filteredImages[selectedImgIndex]}
                            alt="Enlarged Campus Event"
                            style={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain', borderRadius: '4px', boxShadow: '0 0 40px rgba(0,0,0,0.6)' }}
                            onClick={(e) => e.stopPropagation()}
                        />
                        <div style={{ position: 'absolute', bottom: '-40px', left: 0, width: '100%', textAlign: 'center', color: 'white', fontSize: '1.2rem', fontWeight: 'bold' }}>
                            {filteredImages[selectedImgIndex].album || 'General Campus'}
                        </div>
                    </div>

                    <button onClick={showNext} style={{ position: 'absolute', right: '30px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', padding: '15px', color: 'white', cursor: 'pointer', display: 'flex' }}>
                        <ChevronRight size={35} />
                    </button>
                    <div style={{ position: 'absolute', top: '30px', color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', letterSpacing: '2px', background: 'rgba(0,0,0,0.5)', padding: '5px 15px', borderRadius: '20px' }}>
                        {selectedImgIndex + 1} / {filteredImages.length}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageGallery;
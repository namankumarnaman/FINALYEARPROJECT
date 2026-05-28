import React, { useState } from 'react'; // Implemented State
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
// Added ChevronLeft, ChevronRight, and X icons
import { Home as HomeIcon, BookOpen, Clock, Users, Facebook, Twitter, Linkedin, Instagram, Youtube, ChevronLeft, ChevronRight, X } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const CentralLibrary = () => {
    // Local images ka array
    const libraryImages = [
        "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714114/lib1_nasvge.jpg",
        "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714119/lib2_ykdhh7.jpg",
        "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714118/lib3_ilg7aq.jpg"
    ];

    // Modal logic ke liye state
    const [selectedImgIndex, setSelectedImgIndex] = useState(null); // 'null' ka matlab modal closed hai

    // Modal kholne ke liye function
    const openLightbox = (index) => {
        setSelectedImgIndex(index);
        document.body.style.overflow = 'hidden'; // Modal khulne par background scroll band karein
    };

    // Modal band karne ke liye function
    const closeLightbox = () => {
        setSelectedImgIndex(null);
        document.body.style.overflow = 'auto'; // Modal band hone par background scroll chalu karein
    };

    // Agli image dikhane ke liye function (wrapping logic ke saath)
    const showNext = (e) => {
        e.stopPropagation(); // Modal close event ko rokne ke liye
        setSelectedImgIndex((prev) => (prev === libraryImages.length - 1 ? 0 : prev + 1));
    };

    // Pichli image dikhane ke liye function (wrapping logic ke saath)
    const showPrev = (e) => {
        e.stopPropagation(); // Modal close event ko rokne ke liye
        setSelectedImgIndex((prev) => (prev === 0 ? libraryImages.length - 1 : prev - 1));
    };

    return (
        <div className="home-container">
            <Navbar />

            {/* Breadcrumb */}
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Central Library</span>
                </div>
            </div>

            {/* Main Content */}
            <section className="inner-page-section">
                <div className="inner-layout-grid">

                    <PageSidebar menuType="facilities" />

                    <main className="page-main-content">
                        <h2 className="page-title">Central Library</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>The Central Library of GEC Sheohar is the heart of academic and research activities. It provides a quiet, well-lit, and fully air-conditioned environment for students and faculty to study and access a vast collection of resources.</p>

                            {/* --- Library Images Gallery Section (Moved UP here) --- */}
                            <div style={{ marginTop: '30px', marginBottom: '40px' }}>
                                <h3 style={{ color: 'var(--primary-blue)', marginBottom: '20px' }}>Library Gallery</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                                    {libraryImages.map((img, index) => (
                                        <div key={index} style={{ height: '220px', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', cursor: 'pointer' }} onClick={() => openLightbox(index)}>
                                            <img
                                                src={img}
                                                alt={`Library View ${index + 1}`}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                                                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = "https://via.placeholder.com/400x300?text=Library+Image";
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Key Stats */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px', marginBottom: '30px' }}>
                                <div style={{ background: '#f8faff', padding: '20px', borderRadius: '8px', borderLeft: '4px solid var(--primary-blue)' }}>
                                    <BookOpen size={28} color="var(--primary-blue)" style={{ marginBottom: '10px' }} />
                                    <h3 style={{ margin: '0 0 5px 0', fontSize: '1.5rem' }}>1500+</h3>
                                    <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Books & Volumes</p>
                                </div>
                                <div style={{ background: '#f8faff', padding: '20px', borderRadius: '8px', borderLeft: '4px solid var(--bihar-accent)' }}>
                                    <Users size={28} color="var(--bihar-accent)" style={{ marginBottom: '10px' }} />
                                    <h3 style={{ margin: '0 0 5px 0', fontSize: '1.5rem' }}>100</h3>
                                    <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Seating Capacity</p>
                                </div>
                                <div style={{ background: '#f8faff', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #27ae60' }}>
                                    <Clock size={28} color="#27ae60" style={{ marginBottom: '10px' }} />
                                    <h3 style={{ margin: '0 0 5px 0', fontSize: '1.2rem' }}>10 AM - 8 PM</h3>
                                    <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Working Hours</p>
                                </div>
                            </div>

                            <h3 style={{ color: 'var(--primary-blue)' }}>Digital Library</h3>
                            <p>Our library is equipped with high-speed internet computers, allowing students to access e-journals, NPTEL video lectures, and various online digital libraries including IEEE and Springer.</p>

                        </div>
                    </main>
                </div>
            </section>

            {/* Standard Footer */}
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

            {/* --- LIGHTBOX MODAL --- */}
            {/* Jab bhi selectedImgIndex null nahi hota, yeh modal render hota hai */}
            {selectedImgIndex !== null && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 9999, /* Har cheez ke upar dikhane ke liye */
                }}
                    onClick={closeLightbox} /* Background par click karne par band ho */
                >
                    {/* Close Button */}
                    <button onClick={closeLightbox} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                        <X size={40} />
                    </button>

                    {/* Previous Button */}
                    <button onClick={showPrev} style={{ position: 'absolute', left: '20px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', color: 'white', padding: '10px', cursor: 'pointer' }}>
                        <ChevronLeft size={40} />
                    </button>

                    {/* Large Image */}
                    <img
                        src={libraryImages[selectedImgIndex]}
                        alt="Bada View"
                        style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                        onClick={(e) => e.stopPropagation()} /* Image par click karne par modal band na ho */
                    />

                    {/* Next Button */}
                    <button onClick={showNext} style={{ position: 'absolute', right: '20px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', color: 'white', padding: '10px', cursor: 'pointer' }}>
                        <ChevronRight size={40} />
                    </button>

                    {/* Image Counter */}
                    <div style={{ position: 'absolute', bottom: '20px', color: 'white', fontSize: '1.2rem', background: 'rgba(0,0,0,0.5)', padding: '5px 15px', borderRadius: '15px' }}>
                        {selectedImgIndex + 1} / {libraryImages.length}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CentralLibrary;
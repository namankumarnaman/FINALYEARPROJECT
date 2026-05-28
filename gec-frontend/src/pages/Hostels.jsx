import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
// Added icons for social media and lightbox controls
import { Home as HomeIcon, Bed, ShieldCheck, Utensils, Wifi, Facebook, Twitter, Linkedin, Instagram, Youtube, ChevronLeft, ChevronRight, X } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Hostels = () => {
    // Lightbox aur gallery state
    const [selectedImgIndex, setSelectedImgIndex] = useState(null);

    // Hostels images path
    const hostelImages = [
        "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714113/boys-hostel_qdp2au.jpg",
        "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714115/girls-hostel_thxnb9.jpg"
    ];

    // Functions to handle lightbox
    const openLightbox = (index) => {
        setSelectedImgIndex(index);
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        setSelectedImgIndex(null);
        document.body.style.overflow = 'auto';
    };

    const showNext = (e) => {
        e.stopPropagation();
        setSelectedImgIndex((prev) => (prev === hostelImages.length - 1 ? 0 : prev + 1));
    };

    const showPrev = (e) => {
        e.stopPropagation();
        setSelectedImgIndex((prev) => (prev === 0 ? hostelImages.length - 1 : prev - 1));
    };

    return (
        <div className="home-container">
            <Navbar />

            {/* Breadcrumb */}
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>Facilities</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Hostels</span>
                </div>
            </div>

            {/* Main Content */}
            <section className="inner-page-section">
                <div className="inner-layout-grid">

                    <PageSidebar menuType="facilities" />

                    <main className="page-main-content">
                        <h2 className="page-title">Boys & Girls Hostels</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>GEC Sheohar provides excellent on-campus accommodation facilities for both boys and girls. The hostels are designed to provide a "home away from home" experience with all essential amenities ensuring a comfortable and secure stay.</p>

                            {/* --- Hostel Blocks with Clickable Images --- */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginTop: '30px' }}>

                                {/* Boys Hostel Card */}
                                <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                                    {/* Image Section (Clickable) */}
                                    <div
                                        style={{ height: '220px', cursor: 'pointer', overflow: 'hidden' }}
                                        onClick={() => openLightbox(0)} // Index 0 is boys hostel
                                    >
                                        <img
                                            src={hostelImages[0]}
                                            alt="Boys Hostel"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: '0.3s' }}
                                            onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                                            onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://via.placeholder.com/600x400?text=Boys+Hostel+Image";
                                            }}
                                        />
                                    </div>
                                    {/* Text Content */}
                                    <div style={{ padding: '25px' }}>
                                        <h3 style={{ color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '0' }}>
                                            <div style={{ background: '#f5f7fa', padding: '10px', borderRadius: '50%' }}><Bed size={20} /></div>
                                            Boys Hostel
                                        </h3>
                                        <p style={{ margin: '10px 0', fontSize: '1.1rem' }}>Capacity: <strong style={{ color: 'var(--primary-blue)' }}>600 Students</strong></p>
                                        <p style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.6' }}>Well-ventilated rooms, 24x7 water and electricity supply, common room with TV, and indoor games facilities.</p>
                                    </div>
                                </div>

                                {/* Girls Hostel Card */}
                                <div style={{ background: '#fff', border: '1px solid #eaeaea', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                                    {/* Image Section (Clickable) */}
                                    <div
                                        style={{ height: '220px', cursor: 'pointer', overflow: 'hidden' }}
                                        onClick={() => openLightbox(1)} // Index 1 is girls hostel
                                    >
                                        <img
                                            src={hostelImages[1]}
                                            alt="Girls Hostel"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: '0.3s' }}
                                            onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                                            onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://via.placeholder.com/600x400?text=Girls+Hostel+Image";
                                            }}
                                        />
                                    </div>
                                    {/* Text Content */}
                                    <div style={{ padding: '25px' }}>
                                        <h3 style={{ color: 'var(--bihar-accent)', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '0' }}>
                                            <div style={{ background: '#fff4eb', padding: '10px', borderRadius: '50%' }}><Bed size={20} /></div>
                                            Girls Hostel
                                        </h3>
                                        <p style={{ margin: '10px 0', fontSize: '1.1rem' }}>Capacity: <strong style={{ color: 'var(--bihar-accent)' }}>200 Students</strong></p>
                                        <p style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.6' }}>Highly secure campus, strict visitor rules, dedicated warden, RO drinking water, and hygienic mess facility.</p>
                                    </div>
                                </div>

                            </div>

                            {/* Amenities List */}
                            <h3 style={{ marginTop: '40px', color: 'var(--primary-blue)', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Hostel Amenities</h3>
                            <ul style={{ listStyleType: 'none', padding: 0 }}>
                                <li style={{ padding: '15px 0', borderBottom: '1px dashed #ccc', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <ShieldCheck color="var(--primary-blue)" size={24} />
                                    <span style={{ fontSize: '1.05rem' }}>24/7 Security Guards and CCTV Surveillance</span>
                                </li>
                                <li style={{ padding: '15px 0', borderBottom: '1px dashed #ccc', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <Utensils color="var(--primary-blue)" size={24} />
                                    <span style={{ fontSize: '1.05rem' }}>Hygienic Mess providing 4 nutritious meals a day</span>
                                </li>
                                <li style={{ padding: '15px 0', borderBottom: '1px dashed #ccc', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <Wifi color="var(--primary-blue)" size={24} />
                                    <span style={{ fontSize: '1.05rem' }}>High-Speed Wi-Fi Connectivity for academic work</span>
                                </li>
                            </ul>
                        </div>
                    </main>
                </div>
            </section>

            {/* Standard Footer with Social Icons */}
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
            {selectedImgIndex !== null && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(0, 0, 0, 0.92)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 9999,
                }}
                    onClick={closeLightbox}
                >
                    <button onClick={closeLightbox} style={{ position: 'absolute', top: '25px', right: '30px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', color: 'white', padding: '10px', cursor: 'pointer' }}>
                        <X size={35} />
                    </button>

                    <button onClick={showPrev} style={{ position: 'absolute', left: '30px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', color: 'white', padding: '15px', cursor: 'pointer' }}>
                        <ChevronLeft size={40} />
                    </button>

                    <img
                        src={hostelImages[selectedImgIndex]}
                        alt="Enlarged Hostel View"
                        style={{ maxWidth: '85vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 0 40px rgba(0,0,0,0.6)' }}
                        onClick={(e) => e.stopPropagation()}
                    />

                    <button onClick={showNext} style={{ position: 'absolute', right: '30px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', color: 'white', padding: '15px', cursor: 'pointer' }}>
                        <ChevronRight size={40} />
                    </button>

                    <div style={{ position: 'absolute', bottom: '30px', color: 'rgba(255,255,255,0.8)', fontSize: '1.2rem', letterSpacing: '2px', background: 'rgba(0,0,0,0.5)', padding: '5px 20px', borderRadius: '20px' }}>
                        {selectedImgIndex + 1} / {hostelImages.length}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Hostels;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import {
  Megaphone, ArrowRight, Users, GraduationCap,
  BookOpen, Calendar, Facebook, Twitter,
  Linkedin, Instagram, Youtube, ImageIcon, FileText, Briefcase, Award, Menu as MenuIcon,
  ChevronLeft, ChevronRight, X
} from 'lucide-react';
import '../styles/Home.css';

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTab, setActiveTab] = useState('notices');

  // DYNAMIC STATES
  const [slides, setSlides] = useState([]);
  const [allNotices, setAllNotices] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  
  // NEW STATE FOR DYNAMIC STATS
  const [stats, setStats] = useState({ students: 0, branches: 6, faculty: 0 });
  const [loading, setLoading] = useState(true);

  // NEW STATE FOR LIGHTBOX (IMAGE POPUP)
  const [selectedImgIndex, setSelectedImgIndex] = useState(null);

  // FETCH DYNAMIC DATA FROM BACKEND
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [sliderRes, noticeRes, galleryRes, staffRes, studentRes] = await Promise.all([
          axios.get('http://127.0.0.1:5000/api/cms/sliders').catch(() => ({ data: [] })),
          axios.get('http://127.0.0.1:5000/api/notice/public').catch(() => ({ data: [] })), 
          axios.get('http://127.0.0.1:5000/api/cms/gallery/recent').catch(() => ({ data: [] })),
          // Fetching staff and students to calculate dynamic stats
          axios.get('http://127.0.0.1:5000/api/staff/all').catch(() => ({ data: [] })),
          axios.get('http://127.0.0.1:5000/api/student/approved').catch(() => ({ data: [] }))
        ]);

        setSlides(sliderRes.data);
        setAllNotices(noticeRes.data);
        setGalleryImages(galleryRes.data);

        // Calculate active faculty count
        const academicStaff = staffRes.data.filter(staff => 
          ['faculty', 'hod', 'academic_incharge', 'technical_assistant'].includes(staff.role)
        );

        // Update stats state
        setStats({
          students: studentRes.data.length > 0 ? studentRes.data.length : 1200, // Default to 1200 if API fails or is empty initially
          branches: 6, // GEC Sheohar has 6 branches (Civil, EE, ECE, Mech, CSE-DS, CECA)
          faculty: academicStaff.length > 0 ? academicStaff.length : 50 // Default to 50 if API fails
        });

      } catch (err) {
        console.error("Error fetching home data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Slider Timer Logic
  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  // Lightbox Functions
  const openLightbox = (index) => setSelectedImgIndex(index);
  const closeLightbox = () => setSelectedImgIndex(null);

  const showNextImg = (e) => {
    e.stopPropagation();
    setSelectedImgIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
  };

  const showPrevImg = (e) => {
    e.stopPropagation();
    setSelectedImgIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
  };

  // Notice Tab Logic
  const getTabContent = (category) => {
    let filtered = [];
    if (category === 'notices') filtered = allNotices.filter(n => n.category === 'Notice' || n.category === 'News');
    else if (category === 'tenders') filtered = allNotices.filter(n => n.category === 'Tender');
    else if (category === 'placement') filtered = allNotices.filter(n => n.category === 'Placement');
    else if (category === 'awards') filtered = allNotices.filter(n => n.category === 'Award');
    else if (category === 'meeting') filtered = allNotices.filter(n => n.category === 'Meeting');

    return filtered.slice(0, 5); // Show only top 5 in board
  };

  if (loading) {
      return <div style={{height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>Loading GEC Sheohar...</div>;
  }

  return (
    <div className="home-container">
      <Navbar />

      <section className="hero-dashboard-section">
        <div className="hero-grid">
          <div className="slider-container">
            {slides.length > 0 ? slides.map((slide, index) => (
              <div key={slide._id} className={`slide ${index === currentSlide ? 'active' : ''}`} style={{ backgroundImage: `url(${slide.imageUrl})` }}>
                <div className="slide-content">
                  <h2>{slide.title}</h2>
                  <p>{slide.subtitle}</p>
                </div>
              </div>
            )) : <div className="slide active" style={{background: '#003366'}}><div className="slide-content"><h2>Welcome to GEC Sheohar</h2></div></div>}

            <button className="slider-arrow left" onClick={prevSlide}><ChevronLeft size={30} /></button>
            <button className="slider-arrow right" onClick={nextSlide}><ChevronRight size={30} /></button>

            <div className="slider-dots">
              {slides.map((_, idx) => (
                <span key={idx} className={`dot ${idx === currentSlide ? 'active' : ''}`} onClick={() => setCurrentSlide(idx)}></span>
              ))}
            </div>
          </div>

          <div className="news-container">
            <div className="news-header"><Megaphone size={20} color="#fff" /><h3>Latest News / Updates</h3></div>
            <div className="news-body">
              <div className="news-ticker">
                {allNotices.slice(0, 5).map(item => (
                  <Link to="/notices" className="news-item" key={item._id}>
                    <ArrowRight size={14} /> {item.title}
                    {item.isNewBadge && <span className="new-badge">New</span>}
                  </Link>
                ))}
              </div>
            </div>
            <div style={{ width: '100%', marginTop: '10px' }}>
              <Link to="/notices" style={{ textDecoration: 'none', display: 'block', width: '100%' }}>
                <button className="view-all-news" style={{ width: '100%', display: 'block', boxSizing: 'border-box', cursor: 'pointer' }}>View All Updates</button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section - Now Dynamic */}
      <section className="stats-section">
        <div className="stat-card">
          <Users size={36} className="stat-icon" />
          <div className="stat-info">
            <h3>{stats.students}+</h3>
            <p>Active Students</p>
          </div>
        </div>
        <div className="stat-card">
          <GraduationCap size={36} className="stat-icon" />
          <div className="stat-info">
            <h3>{stats.branches}</h3>
            <p>Branches</p>
          </div>
        </div>
        <div className="stat-card">
          <BookOpen size={36} className="stat-icon" />
          <div className="stat-info">
            <h3>{stats.faculty}+</h3>
            <p>Expert Faculty</p>
          </div>
        </div>
      </section>

      {/* Info Board Section */}
      <section className="info-board-section">
        <div className="info-grid">
          <div className="tabbed-board">
            <div className="tab-headers">
              <button className={`tab-btn notices ${activeTab === 'notices' ? 'active' : ''}`} onClick={() => setActiveTab('notices')}><Megaphone size={16} /> Notices</button>
              <button className={`tab-btn tenders ${activeTab === 'tenders' ? 'active' : ''}`} onClick={() => setActiveTab('tenders')}><FileText size={16} /> Tenders</button>
              <button className={`tab-btn placement ${activeTab === 'placement' ? 'active' : ''}`} onClick={() => setActiveTab('placement')}><Briefcase size={16} /> Placement</button>
              <button className={`tab-btn awards ${activeTab === 'awards' ? 'active' : ''}`} onClick={() => setActiveTab('awards')}><Award size={16} /> Awards</button>
              <button className={`tab-btn meeting ${activeTab === 'meeting' ? 'active' : ''}`} onClick={() => setActiveTab('meeting')}><Users size={16} /> Meeting Proc.</button>
            </div>

            <div className="tab-content">
              <ul className="board-list">
                {getTabContent(activeTab).length > 0 ? (
                  getTabContent(activeTab).map((item) => (
                    <li key={item._id}>
                      {item.fileUrl ? (
                        <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="board-link">» {item.title}</a>
                      ) : (
                        <span className="board-link" style={{color: '#0056b3'}}>» {item.title}</span>
                      )}
                      <span className="board-date"><Calendar size={12} /> {new Date(item.date || item.createdAt).toLocaleDateString('en-IN')}</span>
                    </li>
                  ))
                ) : (
                  <li style={{ padding: '15px', color: '#666', textAlign: 'center' }}>No updates available currently.</li>
                )}
              </ul>

              <div className="board-footer">
                <Link to="/notices"><button className="btn-view-more">View More</button></Link>
              </div>
            </div>
          </div>

          <div className="important-links-board">
            <div className="links-header"><MenuIcon size={20} /><h3>Important Links</h3></div>
            <ul className="links-list">
              <li><a href="https://en.wikipedia.org/wiki/All_India_Council_for_Technical_Education" target="_blank" rel="noopener noreferrer">» AICTE</a></li>
              <li><a href="https://state.bihar.gov.in/dst/CitizenHome.html" target="_blank" rel="noreferrer">» DST, Bihar</a></li>
              <li><a href="https://bceceboard.bihar.gov.in/" target="_blank" rel="noreferrer">» BCECEB</a></li>
              <li><a href="https://www.beu-bih.ac.in/" target="_blank" rel="noreferrer">» Bihar Engineering University (BEU)</a></li>
              <li><a href="https://state.bihar.gov.in/educationbihar/CitizenHome.html" target="_blank" rel="noreferrer">» Education Dept. Bihar</a></li>
              <li><a href="https://nptel.ac.in/" target="_blank" rel="noreferrer">» NPTEL Online Courses</a></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Dynamic Gallery Section */}
      <section className="latest-images-section">
        <div className="gallery-header">
          <div className="gallery-title"><ImageIcon size={24} color="var(--primary-blue)" /><h2>Latest Images</h2></div>
          <Link to="/image-gallery" className="gallery-view-all">View All <ArrowRight size={16} /></Link>
        </div>
        <div className="gallery-grid">
          {galleryImages.map((img, index) => (
            <div 
              className="gallery-item" 
              key={img._id || index}
              onClick={() => openLightbox(index)}
              style={{ cursor: 'pointer' }}
            >
              <img
                src={img.url || img.imageUrl}
                alt={`Campus view ${index + 1}`}
                onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/400x300?text=Image+Not+Found"; }}
              />
            </div>
          ))}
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
              <button onClick={showPrevImg} style={{ position: 'absolute', left: '30px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', padding: '15px', color: 'white', cursor: 'pointer', display: 'flex' }}>
                  <ChevronLeft size={35} />
              </button>

              <img
                  src={galleryImages[selectedImgIndex].url || galleryImages[selectedImgIndex].imageUrl}
                  alt="Enlarged Campus Event"
                  style={{ maxWidth: '85vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: '4px', boxShadow: '0 0 40px rgba(0,0,0,0.6)' }}
                  onClick={(e) => e.stopPropagation()}
                  onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/800x600?text=Image+Not+Found"; }}
              />

              <button onClick={showNextImg} style={{ position: 'absolute', right: '30px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', padding: '15px', color: 'white', cursor: 'pointer', display: 'flex' }}>
                  <ChevronRight size={35} />
              </button>
              <div style={{ position: 'absolute', bottom: '30px', color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', letterSpacing: '2px', background: 'rgba(0,0,0,0.5)', padding: '5px 15px', borderRadius: '20px' }}>
                  {selectedImgIndex + 1} / {galleryImages.length}
              </div>
          </div>
      )}
    </div>
  );
};

export default Home;
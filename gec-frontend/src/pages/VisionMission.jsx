import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Facebook, Twitter, Linkedin, Instagram, Youtube, Eye, Target } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const VisionMission = () => {
  return (
    <div className="home-container">
      <Navbar />

      <div className="breadcrumb-container">
        <div className="breadcrumb-content">
          <HomeIcon size={16} color="var(--primary-blue)" />
          <a href="/" className="breadcrumb-link">Home</a>
          <span>/</span> <span>About Us</span> <span>/</span>
          <span style={{ color: '#333', fontWeight: '600' }}>Vision & Mission</span>
        </div>
      </div>

      <section className="inner-page-section">
        <div className="inner-layout-grid">

          <PageSidebar menuType="about" />

          <main className="page-main-content">
            <h2 className="page-title">Vision & Mission</h2>
            <div className="title-underline"></div>

            <div className="content-text">
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                <div style={{ background: 'var(--primary-blue)', color: 'white', padding: '15px', borderRadius: '50%' }}><Eye size={30} /></div>
                <h3 style={{ color: 'var(--primary-blue)', fontSize: '1.8rem', margin: 0 }}>Our Vision</h3>
              </div>
              <div style={{ background: '#f8faff', padding: '25px', borderRadius: '8px', borderLeft: '4px solid var(--primary-blue)', marginBottom: '40px' }}>
                <p style={{ margin: 0, fontStyle: 'italic', fontSize: '1.15rem', fontWeight: '500' }}>
                  "To be a premier institution of technical education, emerging as a center of excellence in engineering, research, and innovation, producing socially responsible and globally competent professionals for the development of the nation."
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                <div style={{ background: 'var(--bihar-accent)', color: 'white', padding: '15px', borderRadius: '50%' }}><Target size={30} /></div>
                <h3 style={{ color: 'var(--bihar-accent)', fontSize: '1.8rem', margin: 0 }}>Our Mission</h3>
              </div>
              <ul style={{ listStyleType: 'none', paddingLeft: '0' }}>
                <li style={{ background: '#fff', padding: '15px', border: '1px solid #eee', borderRadius: '6px', marginBottom: '10px' }}><strong>M1:</strong> To provide quality technical education through innovative teaching-learning processes.</li>
                <li style={{ background: '#fff', padding: '15px', border: '1px solid #eee', borderRadius: '6px', marginBottom: '10px' }}><strong>M2:</strong> To foster a culture of research, innovation, and entrepreneurship among students and faculty.</li>
                <li style={{ background: '#fff', padding: '15px', border: '1px solid #eee', borderRadius: '6px', marginBottom: '10px' }}><strong>M3:</strong> To bridge the gap between industry and academia by promoting industrial collaborations and hands-on training.</li>
                <li style={{ background: '#fff', padding: '15px', border: '1px solid #eee', borderRadius: '6px', marginBottom: '10px' }}><strong>M4:</strong> To instil ethical values, leadership qualities, and a sense of social responsibility in future engineers.</li>
              </ul>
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

export default VisionMission;
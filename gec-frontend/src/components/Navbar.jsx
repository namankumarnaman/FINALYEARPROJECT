import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import '../styles/Navbar.css';
import {
  Menu, X, ChevronDown, LogIn, Home as HomeIcon,
  Info, GraduationCap, Building2, Briefcase, 
  Image as ImageIcon, Phone, User, Target, ShieldCheck,
  Network, FileText, Calendar, Book, Bed, Trophy, 
  Activity, Dumbbell, Wifi, Eye, Video, Clapperboard, ClipboardCheck, Users
} from 'lucide-react';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null); 
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  const toggleDropdown = (menuName) => {
    setActiveDropdown(activeDropdown === menuName ? null : menuName);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
  };

  return (
    <>
      <header className="main-header">
        <div className="header-content">
          <div className="logo-box">
            <img src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714136/gec-sheohar-logo_pdhqud.png" alt="GEC Logo" className="college-logo" />
          </div>
          <div className="title-box">
            <h1 className="college-name">Government Engineering College Sheohar</h1>
            <p className="dept-text">( Dept. of Science, Technology & Technical Education )</p>
            <p className="govt-bihar">Government Of Bihar</p>
          </div>
          <div className="logo-box">
            <img src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714133/beu-logo_kx6pem.png" alt="BEU Logo" className="uni-logo" />
            <span className="uni-text">Affiliated to BEU, Patna</span>
          </div>
        </div>
      </header>

      <nav className="home-nav">
        <div className="nav-container">
          {/* Hamburger Menu Button */}
          <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={32} color="#ffffff" strokeWidth={2.5} /> : <Menu size={32} color="#ffffff" strokeWidth={2.5} />}
          </button>

          <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            <li>
                <Link to="/" className={isActive('/')} onClick={closeMenu}><HomeIcon size={18} /> Home</Link>
            </li>

            {/* --- ABOUT US --- */}
            <li className={`dropdown ${activeDropdown === 'about' ? 'mobile-open' : ''}`}>
              <span 
                className={`dropdown-trigger ${location.pathname.includes('principal') || location.pathname.includes('vision') || location.pathname.includes('administration') ? 'active' : ''}`}
                onClick={() => toggleDropdown('about')}
              >
                <Info size={18} /> About Us <ChevronDown size={14} />
              </span>
              <div className="dropdown-content">
                <Link to="/principal-message" onClick={closeMenu}><User size={16} /> Principal's Message</Link>
                <Link to="/vision-mission" onClick={closeMenu}><Target size={16} /> Vision & Mission</Link>
                <Link to="/administration" onClick={closeMenu}><ShieldCheck size={16} /> Administration</Link>
              </div>
            </li>

            {/* --- ACADEMICS --- */}
            <li className={`dropdown ${activeDropdown === 'academics' ? 'mobile-open' : ''}`}>
              <span 
                className={`dropdown-trigger ${location.pathname.includes('departments') || location.pathname.includes('syllabus') || location.pathname.includes('calendar') ? 'active' : ''}`}
                onClick={() => toggleDropdown('academics')}
              >
                <GraduationCap size={18} /> Academics <ChevronDown size={14} />
              </span>
              <div className="dropdown-content">
                <Link to="/departments" onClick={closeMenu}><Network size={16} /> Departments</Link>
                <Link to="/syllabus" onClick={closeMenu}><FileText size={16} /> Syllabus</Link>
                <Link to="/academic-calendar" onClick={closeMenu}><Calendar size={16} /> Academic Calendar</Link>
              </div>
            </li>

            {/* --- FACILITIES --- */}
            <li className={`dropdown ${activeDropdown === 'facilities' ? 'mobile-open' : ''}`}>
              <span 
                className={`dropdown-trigger ${location.pathname.includes('computer') || location.pathname.includes('library') || location.pathname.includes('hostel') || location.pathname.includes('sports') || location.pathname.includes('medical') || location.pathname.includes('guest') || location.pathname.includes('gym') || location.pathname.includes('wifi') ? 'active' : ''}`}
                onClick={() => toggleDropdown('facilities')}
              >
                <Building2 size={18} /> Facilities & Services <ChevronDown size={14} />
              </span>
              <div className="dropdown-content">
                <Link to="/computer-center" onClick={closeMenu}><Network size={16} /> Computer Center</Link>
                <Link to="/library" onClick={closeMenu}><Book size={16} /> Central Library</Link>
                <Link to="/hostels" onClick={closeMenu}><Bed size={16} /> Hostels</Link>
                <Link to="/sports" onClick={closeMenu}><Trophy size={16} /> Sports Facilities</Link>
                <Link to="/medical" onClick={closeMenu}><Activity size={16} /> Medical Facilities</Link>
                <Link to="/guest-house" onClick={closeMenu}><HomeIcon size={16} /> Guest House</Link>
                <Link to="/gym" onClick={closeMenu}><Dumbbell size={16} /> Gymnasium</Link>
                <Link to="/wifi" onClick={closeMenu}><Wifi size={16} /> Wi-Fi</Link>
              </div>
            </li>

            {/* --- T&P CELL --- */}
            <li className={`dropdown ${activeDropdown === 'placement' ? 'mobile-open' : ''}`}>
              <span 
                className={`dropdown-trigger ${location.pathname.includes('placement') || location.pathname.includes('gate') ? 'active' : ''}`}
                onClick={() => toggleDropdown('placement')}
              >
                <Briefcase size={18} /> T&P Cell <ChevronDown size={14} />
              </span>
              <div className="dropdown-content">
                <Link to="/about-placement" onClick={closeMenu}><Info size={16} /> About Placement</Link>
                <Link to="/placement-brochure" onClick={closeMenu}><FileText size={16} /> Placement Brochure</Link>
                <Link to="/placement-list" onClick={closeMenu}><Users size={16} /> Placement List</Link>
                <Link to="/gate-record" onClick={closeMenu}><ClipboardCheck size={16} /> GATE Record</Link>
              </div>
            </li>

            {/* --- GALLERY --- */}
            <li className={`dropdown ${activeDropdown === 'gallery' ? 'mobile-open' : ''}`}>
              <span 
                className={`dropdown-trigger ${location.pathname.includes('gallery') ? 'active' : ''}`}
                onClick={() => toggleDropdown('gallery')}
              >
                <ImageIcon size={18} /> Gallery <ChevronDown size={14} />
              </span>
              <div className="dropdown-content">
                <Link to="/image-gallery" onClick={closeMenu}><Eye size={16} /> Image Galleries</Link>
                <Link to="/video-gallery" onClick={closeMenu}><Video size={16} /> Video Galleries</Link>
                <Link to="/media-gallery" onClick={closeMenu}><Clapperboard size={16} /> Media Galleries</Link>
              </div>
            </li>
            
            {/* --- CONTACTS --- */}
            <li>
                <Link to="/contact" className={isActive('/contact')} onClick={closeMenu}>
                    <Phone size={18} /> Contacts
                </Link>
            </li>

            {/* --- LOGIN --- */}
            <li className="nav-login-btn">
              <button onClick={() => { navigate('/login'); closeMenu(); }} className="btn-login-cta">
                <LogIn size={16} /> Login
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
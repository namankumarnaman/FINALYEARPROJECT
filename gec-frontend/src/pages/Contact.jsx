import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import { 
    Home as HomeIcon, MapPin, Phone, Mail, 
    Facebook, Twitter, Linkedin, Instagram, Youtube 
} from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Contact = () => {
    return (
        <div className="home-container">
            <Navbar />

            {/* Breadcrumb */}
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Contact Us</span>
                </div>
            </div>

            {/* Main Contact Section */}
            <section className="inner-page-section" style={{ maxWidth: '1100px', margin: '0 auto', padding: '60px 20px' }}>
                
                {/* Header Section */}
                <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                    <h2 className="page-title" style={{ fontSize: '2.2rem', color: '#0f172a' }}>Get In Touch</h2>
                    <div className="title-underline" style={{ margin: '0 auto', width: '80px', height: '4px', borderRadius: '2px' }}></div>
                    <p style={{ marginTop: '20px', color: '#64748b', fontSize: '1.1rem', maxWidth: '600px', margin: '20px auto 0' }}>
                        We are here to help and answer any question you might have. We look forward to hearing from you.
                    </p>
                </div>

                {/* Grid Layout for Contact Info and Social Media */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '50px', alignItems: 'start' }}>

                    {/* LEFT COLUMN: Contact Info Cards */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                        
                        {/* Address Card */}
                        <div style={{ background: '#ffffff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', display: 'flex', gap: '20px', alignItems: 'flex-start', transition: 'transform 0.3s ease' }}>
                            <div style={{ background: '#eff6ff', padding: '16px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                <MapPin size={26} color="#3b82f6" />
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#1e293b' }}>College Campus</h4>
                                <p style={{ margin: 0, color: '#475569', fontSize: '0.95rem', lineHeight: '1.6' }}>
                                    Government Engineering College, Sheohar<br />
                                    Chhatauna Bisunpur, Block- Piprahi,<br />
                                    Sheohar, Bihar, Pin Code-843329
                                </p>
                            </div>
                        </div>

                        {/* Email Card */}
                        <div style={{ background: '#ffffff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                            <div style={{ background: '#fef3c7', padding: '16px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                <Mail size={26} color="#d97706" />
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#1e293b' }}>Email Address</h4>
                                <p style={{ margin: 0, color: '#475569', fontSize: '0.95rem', lineHeight: '1.6' }}>
                                    sce.sheohar@gmail.com<br />
                                </p>
                            </div>
                        </div>

                        {/* Phone Card */}
                        <div style={{ background: '#ffffff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                            <div style={{ background: '#dcfce7', padding: '16px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                <Phone size={26} color="#16a34a" />
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#1e293b' }}>Phone Number</h4>
                                <p style={{ margin: 0, color: '#475569', fontSize: '0.95rem', lineHeight: '1.6' }}>
                                    +91-9031085516<br />
                                    <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Mon - Sat, 10:00 AM - 05:00 PM</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Social Media Links Section */}
                    <div style={{ background: '#ffffff', padding: '40px 30px', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9' }}>
                        <h3 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '1.5rem' }}>Connect With Us</h3>
                        <p style={{ color: '#64748b', marginBottom: '30px', lineHeight: '1.6', fontSize: '0.95rem' }}>
                            Stay updated with our latest academic events, placement news, and campus announcements by following our official social media channels.
                        </p>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Facebook */}
                            <a href="https://www.facebook.com/share/P96conXp3siyw5HQ/" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '14px 20px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', textDecoration: 'none', color: '#334155', fontWeight: '600', transition: 'all 0.3s ease' }}>
                                <div style={{ background: '#1877F2', padding: '10px', borderRadius: '8px', display: 'flex', color: 'white' }}>
                                    <Facebook size={20} />
                                </div> 
                                Follow on Facebook
                            </a>
                            
                            {/* Twitter (X) */}
                            <a href="https://x.com/gecsheohar2023" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '14px 20px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', textDecoration: 'none', color: '#334155', fontWeight: '600', transition: 'all 0.3s ease' }}>
                                <div style={{ background: '#000000', padding: '10px', borderRadius: '8px', display: 'flex', color: 'white' }}>
                                    <Twitter size={20} />
                                </div> 
                                Follow on Twitter (X)
                            </a>
                            
                            {/* LinkedIn */}
                            <a href="https://www.linkedin.com/in/government-engineering-college-sheohar-8a27262a8" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '14px 20px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', textDecoration: 'none', color: '#334155', fontWeight: '600', transition: 'all 0.3s ease' }}>
                                <div style={{ background: '#0A66C2', padding: '10px', borderRadius: '8px', display: 'flex', color: 'white' }}>
                                    <Linkedin size={20} />
                                </div> 
                                Connect on LinkedIn
                            </a>
                            
                            {/* Instagram */}
                            <a href="https://www.instagram.com/gecsheohar2019" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '14px 20px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', textDecoration: 'none', color: '#334155', fontWeight: '600', transition: 'all 0.3s ease' }}>
                                <div style={{ background: '#E4405F', padding: '10px', borderRadius: '8px', display: 'flex', color: 'white' }}>
                                    <Instagram size={20} />
                                </div> 
                                Follow on Instagram
                            </a>
                            
                            {/* YouTube */}
                            <a href="https://youtube.com/@gec_sheohar" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '14px 20px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', textDecoration: 'none', color: '#334155', fontWeight: '600', transition: 'all 0.3s ease' }}>
                                <div style={{ background: '#FF0000', padding: '10px', borderRadius: '8px', display: 'flex', color: 'white' }}>
                                    <Youtube size={20} />
                                </div> 
                                Subscribe on YouTube
                            </a>
                        </div>
                    </div>

                </div>
            </section>

            {/* Footer */}
            <footer className="home-footer">
                <div className="footer-content">
                    <div className="footer-text-center">
                        <p>&copy; 2026 GEC Sheohar. All Rights Reserved.</p>
                        <span className="dev-credit">
                            Designed & Developed by <Link to="/developers">Student Web Team</Link>
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Contact;
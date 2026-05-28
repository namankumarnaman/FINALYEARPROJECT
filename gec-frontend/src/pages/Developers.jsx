import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import { Mail, Facebook, Twitter,
  Linkedin, Instagram, Youtube, User, Hash,GraduationCap } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Developers = () => {

    // --- STUDENTS DATA ---
    const team = [
        {
            name: "Vikash Kumar",
            photo: "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714186/vikash_ooazyv.jpg",
            branch: "CSE (Data Science)",
            semester: "4th Year (8th Sem)",
            regNo: "22153145006",
            role: "Full Stack Developer",
            email: "vikashkumar113011@gmail.com",
            linkedinID: "vikash-kumar-433a33304"
        },
        {
            name: "Divyam Vishal",
            photo: "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714185/divyam_phfv8a.jpg",
            branch: "CSE (Data Science)",
            semester: "4th Year (8th Sem)",
            regNo: "22153145039",
            role: "Backend & Database",
            email: "divyamvishal0708@gmail.com",
            linkedinID: "divyamvishal"
        },
        {
            name: "Ankit Raj",
            photo: "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714184/ankit_s7ctul.jpg",
            branch: "CSE (Data Science)",
            semester: "4th Year (8th Sem)",
            regNo: "22153145043",
            role: "Frontend UI/UX",
            email: "ankitrajankit.ara@gmail.com",
            linkedinID: "ankit-raj-a3502b314"
        },
        {
            name: "Naman Kumar Naman",
            photo: "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714185/naman_v5ltlq.jpg",
            branch: "CSE (Data Science)",
            semester: "4th Year (8th Sem)",
            regNo: "22153145032",
            role: "Testing & Deployment",
            email: "namankumarnaman3@gmail.com",
            linkedinID: "naman-kumar-naman"
        },
        {
            name: "Ajeet Kumar",
            photo: "https://res.cloudinary.com/dshdogmuk/image/upload/v1777714184/ajeet_ag4fee.jpg",
            branch: "CSE (Data Science)",
            semester: "4th Year (8th Sem)",
            regNo: "22153145041",
            role: "Testing & Deployment",
            email: "ajeetkumar050320011@gmail.com",
            linkedinID: "ajeet737"
        }
    ];

    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}> Developers Team</span>
                </div>
            </div>

            <section className="inner-page-section" style={{ padding: '40px 10%' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h3 style={{ color: 'var(--text-dark)', fontSize: '1.5rem', fontWeight: '600' }}>Project Developers</h3>
                    <div className="title-underline" style={{ margin: '0 auto' }}></div>
                </div>

                {/* --- STUDENTS GRID --- */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '30px'
                }}>
                    {team.map((dev, index) => (
                        <div key={index} style={{
                            background: '#fff',
                            borderRadius: '15px',
                            padding: '25px',
                            textAlign: 'center',
                            boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                            border: '1px solid #eee',
                            transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                        }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 12px 25px rgba(0,0,0,0.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.06)';
                            }}
                        >
                            <img src={dev.photo} alt={dev.name} style={{
                                width: '110px', height: '110px', borderRadius: '50%',
                                objectFit: 'cover', border: '3px solid var(--primary-blue)',
                                marginBottom: '15px'
                            }} />

                            <h3 style={{ margin: '5px 0', color: 'var(--primary-blue)' }}>{dev.name}</h3>
                            <p style={{ fontWeight: '600', color: '#444', fontSize: '0.9rem' }}>{dev.role}</p>

                            <div style={{ margin: '15px 0', textAlign: 'left', fontSize: '0.85rem', color: '#555' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                    <Hash size={16} color="var(--bihar-accent)" /> <span><b>Reg No:</b> {dev.regNo}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                    <User size={16} color="var(--primary-blue)" /> <span>{dev.branch}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <GraduationCap size={16} color="#27ae60" /> <span>{dev.semester}</span>
                                </div>
                            </div>

                            {/* STUDENT CONTACT DETAILS (Text + Icon) */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '15px', borderTop: '1px dashed #eee', paddingTop: '15px', textAlign: 'left', fontSize: '0.85rem' }}>
                                <a href={`mailto:${dev.email}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#444', textDecoration: 'none', fontWeight: '500' }}>
                                    <Mail size={16} color="#ea4335" style={{ minWidth: '16px' }} />
                                    <span style={{ wordBreak: 'break-all' }}>{dev.email}</span>
                                </a>
                                <a href={`https://linkedin.com/in/${dev.linkedinID}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#444', textDecoration: 'none', fontWeight: '500' }}>
                                    <Linkedin size={16} color="#0077b5" style={{ minWidth: '16px' }} />
                                    <span style={{ wordBreak: 'break-all' }}>in/{dev.linkedinID}</span>
                                </a>
                            </div>
                        </div>
                    ))}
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

export default Developers;
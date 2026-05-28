import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Facebook, Twitter, Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const PrincipalMessage = () => {
    return (
        <div className="home-container">
            <Navbar />

            {/* --- BREADCRUMB --- */}
            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a>
                    <span>/</span> <span>About Us</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Principal's Message</span>
                </div>
            </div>

            {/* --- MAIN SECTION --- */}
            <section className="inner-page-section">
                <div className="inner-layout-grid">

                    {/* SIDEBAR */}
                    <PageSidebar menuType="about" />

                    {/* CONTENT */}
                    <main className="page-main-content">
                        <h2 className="page-title">Principal's Message</h2>
                        <div className="title-underline"></div>

                        {/* Principal Photo */}
                        <div style={{
                            width: '100%',
                            maxWidth: '750px',
                            margin: '30px auto 40px auto',
                            background: '#fff',
                            borderRadius: '10px',
                            border: '1px solid #eaeaea',
                            overflow: 'hidden',
                            textAlign: 'center',
                            boxShadow: '0 5px 20px rgba(0,0,0,0.08)'
                        }}>

                            <div style={{ width: '100%', height: '380px', backgroundColor: '#f0f0f0' }}>
                                <img
                                    src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714133/principal-photo_l01kxd.jpg"
                                    alt="Principal of GEC Sheohar"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        borderBottom: '4px solid var(--bihar-accent)'
                                    }}
                                />
                            </div>
                        </div>


                        <div className="content-text" style={{ minWidth: '300px' }}>
                            <p>Welcome to Government Engineering College, Sheohar, a distinguished institution nestled in the heart of Bihar’s academic landscape. Since its establishment in 2019 under the aegis of the Department of Science and Technology, Bihar, our college has been committed to fostering excellence in technical education and nurturing future engineering leaders.</p>

                            <p>Aligned with Bihar Engineering University and approved by the AICTE, our college stands as a testament to our dedication to providing a transformative learning experience. Through Bihar Combined Entrance Competitive Examination Board, we aim to pick the brightest mind eager to embark on a four year journey of Bachelor of Technology courses across Six diverse branches.</p>

                            <p>Our departments- Civil Engineering, Mechanical Engineering, Electrical Engineering, Electronics & Communication Engineering, Computer Science and Engineering (Data Science) and Civil Engineering with Computer Application-stands as pillars of opportunity, offering an annual intake of 60 students in each branch.</p>

                            <p>As we transition from our initial phase to a promising future, we remain resolute in our commitment to crafting an environment that blends academic rigor with holistic development. We built an atmosphere where academic learning intertwines seamlessly with extracurricular activities, preparing our students to thrive in an increasingly competitive world.</p>

                            <p>The welfare of our students remains central to our institution. We continuously endeavor to introduce cutting-edge academic programs to equip our students with the skills and knowledge essential for success beyond the confines of our campus. Similarly our faculty members are our invaluable assets, encouraged to employ innovative teaching methodologies infused with human values, ensuring a transformative educational experience.</p>

                            <p>Our infrastructure is continuously evolving to facilitate best in class academic and research endeavors. With a focus on blending tradition and modernity, we strive to create an environment conducive to holistic growth and learning.</p>

                            <p>I am confident that through the collaborative efforts of our dedicated faculty, supportive non-teaching staff, and enthusiastic students, Government Engineering College, Sheohar, will continue to evolve into a hub of academic excellence and innovation.</p>

                            <p>Join us on this exciting journey of knowledge, discovery and growth at Government Engineering College, Sheohar.</p>

                            {/* --- Signature Block --- */}
                            <div style={{ marginTop: '50px', borderTop: '2px dashed #eaeaea', paddingTop: '25px', marginBottom: '30px' }}>
                                <p style={{ margin: '0 0 10px 0', fontStyle: 'italic', color: '#555' }}>Warm Regards,</p>
                                <p style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: 'var(--primary-blue)' }}>Prof. (Dr.) Keshavendra Choudhary</p>
                                <p style={{ margin: '5px 0 0 0', fontWeight: '600', color: 'var(--bihar-accent)' }}>Principal</p>
                                <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '0.95rem' }}>Government Engineering College Sheohar</p>
                            </div>
                        </div>

                    </main>
                </div>
            </section>

            {/* --- FOOTER --- */}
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

export default PrincipalMessage;
import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Award, Facebook, Twitter,
  Linkedin, Instagram, Youtube } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const PlacementList = () => {
    // Complete placed student data from the list
    const placedStudents = [
        { name: "Bhavna Kumari", branch: "21101145029", company: "MOTHERSON AUTOMOTIVE TECHNOLOGIES & ENGINEERING", package: "2.4 LPA" },
        { name: "Khushboo Kumari", branch: "21101145016", company: "MOTHERSON AUTOMOTIVE TECHNOLOGIES & ENGINEERING", package: "2.4 LPA" },
        { name: "Ravi Ranjan", branch: "22101145902", company: "ECOSPACE", package: "3.0 LPA" },
        { name: "Deepak Kumar", branch: "22101145903", company: "ECOSPACE", package: "3.0 LPA" },
        { name: "Deependra Kumar", branch: "22101145905", company: "ECOSPACE", package: "3.0 LPA" },
        { name: "Vibhu Bhaskar", branch: "21101145008", company: "ECOSPACE", package: "3.0 LPA" },
        { name: "Kumari Nidhi Rai", branch: "21101145021", company: "ECOSPACE / PRITHIVI PRATAP BUILDCON", package: "3.0 / 5.0 LPA" },
        { name: "Sonu Kumar", branch: "21101145024", company: "PRITHIVI PRATAP BUILDCON / APTIVE COMPONENT INDIA PVT. LTD.", package: "5.0 / 2.52 LPA" },
        { name: "Sudhanshu Kumar", branch: "21101145019", company: "APTIVE COMPONENT INDIA PVT. LTD. / MRF", package: "2.52 / 2.46 LPA" },
        { name: "Kishan Kumar", branch: "21101145031", company: "APTIVE COMPONENT INDIA PVT.LTD. / MRF", package: "1.25 / 2.46 LPA" },
        { name: "Kishan Kumar", branch: "21101145031", company: "APTIVE COMPONENT INDIA PVT.LTD. / MRF", package: "1.25 / 2.46 LPA" },
        { name: "Subhas Kumar", branch: "21101145001", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.25 LPA" },
        { name: "Aditya Raj", branch: "22101145913", company: "MRF.", package: "2.46 LPA" },
        { name: "Vivek Kumar", branch: "21101145036", company: "MRF.", package: "2.46 LPA" },
        { name: "Rakesh Kumar", branch: "22101145911", company: "MRF.", package: "2.46 LPA" },
        { name: "Ravi Ranjan Kumar", branch: "22101145906", company: "MRF.", package: "2.46 LPA" },
        { name: "Abhishek Kumar", branch: "21101145039", company: "MRF.", package: "2.46 LPA" },
        { name: "Smrity Rajr", branch: "21101145017", company: "YOKOHAMA", package: "2.50 LPA" },
        { name: "Prince Kumar", branch: "22102145902", company: "APTIVE COMPONENT INDIA PVT.LTD./COGENT", package: "2.52/ 2.28 LPA" },
        { name: "Abhinav Raj", branch: "22101145905", company: "APTIVE COMPONENT INDIA PVT.LTD./COGENT", package: "2.52/ 2.28 LPA" },
        { name: "Abhishek Kumar", branch: "22102145905", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "1.25/2.46 LPA" },
        { name: "Rahul Kumar", branch: "22102145902", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Rohit Kumar", branch: "22102145909", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52/ 2.46 LPA" },
        { name: "Vivek Vishal", branch: "21101145036", company: "APTIVE COMPONENT INDIA PVT.LTD.MRF", package: "2.52/ 2.52 LPA" },
        { name: "Vibha Kumari", branch: "22101145911", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52 LPA / 2.46 LPA" },
        { name: "Vishal Kumar", branch: "22102145904", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Suman Kumar", branch: "22102145906", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52 LPA /2.46 LPA" },
        { name: "Prince Kumar", branch: "21102145001", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52 LPA /2.46 LPA" },
        { name: "Shubham Kumar", branch: "22102145910", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Santosh Kumar", branch: "22103145911", company: "MRF", package: "2.46 LPA" },
        { name: "Sanskriti Singh", branch: "21103145001", company: "QSPIDER /YOKOHAMA", package: "3.60 /2.50 LPA" },
        { name: "Kumari Kritanjali", branch: "22103145942", company: "QSPIDER", package: "3.60 LPA" },
        { name: "Anant Raj", branch: "221031459122", company: "QSPIDER", package: "3.60 LPA" },
        { name: "Himanshu Raj", branch: "22103145927", company: "QSPIDER", package: "3.60 LPA" },
        { name: "Amar Kumar", branch: "22103145922", company: "QSPIDER", package: "3.60 LPA" },
        { name: "Taj Hussain", branch: "22104145925", company: "APTIVE COMPONENT INDIA PVT.LTD", package: "2.52 LPA" },
        { name: "Swaraj Kumar", branch: "22103145914", company: "APTIVE COMPONENT INDIA PVT.LTD./1.MRF", package: "1.52/2.46 LPA" },
        { name: "Monu Kumar", branch: "22103145915", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Prince Kumar", branch: "21103145004", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52 / 2.46 LPA" },
        { name: "Raushan Kumar", branch: "22103145939", company: "APTIVE COMPONENT INDIA PVT.LTD./COGENT", package: "2.52 /2.28 LPA" },
        { name: "Ritik Kumar", branch: "22103145916", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52 /2.46 LPA" },
        { name: "Aanshu Kumari", branch: "22103145904", company: "APTIVE COMPONENT INDIA PVT.LTD", package: "2.52 LPA" },
        { name: "Om Prakash", branch: "22103145941", company: "APTIVE COMPONENT INDIA PVT.LTD", package: "2.52 LPA" },
        { name: "Priyanka Kumari", branch: "22103145921", company: "APTIVE COMPONENT INDIA PVT.LTD./YOKOHAMA", package: "2.52 /2.50 LPA" },
        { name: "Sadhna Kumari", branch: "22103145910", company: "APTIVE COMPONENT INDIA PVT.LTD", package: "2.52 LPA" },
        { name: "Aman Verma", branch: "22103145905", company: "APTIVE COMPONENT INDIA PVT.LTD", package: "2.52 LPA" },
        { name: "Anjali Sinha", branch: "22103145913", company: "APTIVE COMPONENT INDIA PVT.LTD", package: "2.52 LPA" },
        { name: "Ramesh Kumar", branch: "22103145908", company: "APTIVE COMPONENT INDIA PVT.LTD", package: "2.52 LPA" },
        { name: "Aniket Kumar", branch: "21103145003", company: "MRF", package: "2.46 LPA" },
        { name: "Kundan Kumar", branch: "22103145937", company: "MRF", package: "2.46 LPA" },
        { name: "Rahul Kumar", branch: "22103145920", company: "MRF", package: "2.46 LPA" },
        { name: "Shalini Anand", branch: "22104145906", company: "MOTHERSON AUTOMOTIVE TECHNOLOGIES & ENGINEERING / RINEX TECHNOLOGY", package: "2.40 /7.0 LPA" },
        { name: "Rajesh Kumar", branch: "22104145934", company: "PRAVISHT DIGITAL", package: "3.27 LPA" },
        { name: "Shruti Srivastava", branch: "22104145910", company: "APTIVE COMPONENT INDIA PVT.LTD./QSPIDER/YOKOHAMA", package: "2.52 /3.60 /2.50 LPA" },
        { name: "Anisha Singh", branch: "22104145916", company: "APTIVE COMPONENT INDIA PVT.LTD./QSPIDER/YOKOHAMA", package: "2.52 /3.60 /2.50 LPA" },
        { name: "Simran Kumari", branch: "22104145917", company: "APTIVE COMPONENT INDIA PVT.LTD./QSPIDER", package: "2.52 /3.60 LPA" },
        { name: "Shikha Kumari", branch: "22104145913", company: "APTIVE COMPONENT INDIA PVT.LTD./QSPIDER/YOKOHAMA", package: "2.52 /3.60 /2.50 LPA" },
        { name: "Anand Raj", branch: "22104145928", company: "APTIVE COMPONENT INDIA PVT.LTD./QSPIDER", package: "2.52 /3.60 LPA" },
        { name: "Shivam Kumar Singh", branch: "22104145908", company: "APTIVE COMPONENT INDIA PVT.LTD./QSPIDER/PRITHIVI PRATAP BUILDCON", package: "2.52 /3.60 /5.0 LPA" },
        { name: "Gaurav Kumar Golu", branch: "22104145901", company: "QSPIDER", package: "3.60 LPA" },
        { name: "Santosh Kumar", branch: "22104145923", company: "QSPIDER", package: "3.60 LPA" },
        { name: "Shakti Suman", branch: "22104145936", company: "APTIVE COMPONENT INDIA PVT.LTD./QSPIDER/COGENT", package: "2.52/3.602.28 LPA" },
        { name: "Sumit Kumar Suman", branch: "22104145929", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Sneha Kumari", branch: "22104145914", company: "APTIVE COMPONENT INDIA PVT.LTD./YOKOHAMA", package: "2.52/2.50 LPA" },
        { name: "Rahul Kumar Yadav", branch: "22104145939", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Ravi Ranjan", branch: "22104145937", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52 /2.46 LPA" },
        { name: "Abhishek Kumar Singh", branch: "21104145009", company: "APTIVE COMPONENT INDIA PVT.LTD./COGENT", package: "2.52 /2.28 LPA" },
        { name: "Amrita Bharti", branch: "22104145911", company: "APTIVE COMPONENT INDIA PVT.LTD./YOKOHAMA", package: "2.52 /2.50 LPA" },
        { name: "Rakhee Gupta", branch: "22104145915", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Deepak Kumar", branch: "22104145933", company: "APTIVE COMPONENT INDIA PVT.LTD./MRF", package: "2.52 /2.46 LPA" },
        { name: "Abhishek Kumar", branch: "22104145903", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "" },
        { name: "Nitu Kumarir", branch: "22104145909", company: "APTIVE COMPONENT INDIA PVT.LTD./YOKOHAMA", package: "2.52 /2.50 LPA" },
        { name: "Shefali Sinha", branch: "22104145902", company: "APTIVE COMPONENT INDIA PVT.LTD./YOKOHAMA", package: "2.52 /2.50 LPA" },
        { name: "Ajeet Kumar", branch: "22104145920", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" },
        { name: "Manikanksha Kumari", branch: "22104145912", company: "YOKOHAMA", package: "2.50 LPA" },
        { name: "Vipin Kumar", branch: "22104145935", company: "MRF", package: "2.46 LPA" },
        { name: "Vicky Kumar", branch: "22104145921", company: "MRF", package: "2.46 LPA" },
        { name: "Swati Kumari", branch: "22104145918", company: "APTIVE COMPONENT INDIA PVT.LTD.", package: "2.52 LPA" }
    ];

    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a> <span>/</span> <span>T&P Cell</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Placement List</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="placement" />

                    <main className="page-main-content">
                        <h2 className="page-title">Recent Placements</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>We are proud of our students who have secured excellent placements in top multinational companies and core engineering sectors. Here is a glimpse of our recently placed achievers.</p>

                            <div style={{ overflowX: 'auto', marginTop: '30px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #eaeaea', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
                                    <thead>
                                        <tr style={{ background: 'var(--primary-blue)', color: 'white', textAlign: 'left' }}>
                                            <th style={{ padding: '15px', borderRadius: '6px 0 0 0' }}>Student Name</th>
                                            {/* Changed heading from Branch to Registration Number based on the data provided */}
                                            <th style={{ padding: '15px' }}>Registration Number</th>
                                            <th style={{ padding: '15px' }}>Company Placed</th>
                                            <th style={{ padding: '15px', borderRadius: '0 6px 0 0' }}>Package Offered</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {placedStudents.map((student, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid #eaeaea', background: idx % 2 === 0 ? '#fcfcfc' : '#fff' }}>
                                                <td style={{ padding: '15px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Award size={16} color="var(--bihar-accent)" /> {student.name}
                                                </td>
                                                {/* Using the 'branch' key which actually holds the Reg No in the dummy data above */}
                                                <td style={{ padding: '15px' }}>{student.branch}</td>
                                                <td style={{ padding: '15px', fontWeight: '600' }}>{student.company}</td>
                                                <td style={{ padding: '15px', color: '#27ae60', fontWeight: 'bold' }}>{student.package}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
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

export default PlacementList;
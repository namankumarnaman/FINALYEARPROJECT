import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import PageSidebar from '../components/PageSidebar';
import { Home as HomeIcon, Facebook, Twitter, Linkedin, Instagram, Youtube, Network, ChevronDown, ChevronUp, Mail, Loader2, AlertCircle } from 'lucide-react';
import '../styles/Home.css';
import '../styles/InnerPage.css';

const Departments = () => {
    const [openDept, setOpenDept] = useState(null);
    const [departmentsData, setDepartmentsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const toggleDept = (deptName) => {
        if (openDept === deptName) {
            setOpenDept(null); 
        } else {
            setOpenDept(deptName); 
        }
    };

    // Fetch faculty data from the database
    useEffect(() => {
        const fetchDepartmentsData = async () => {
            try {
                // CHANGED: Using the new public endpoint. No token needed for this!
                const response = await axios.get('http://127.0.0.1:5000/api/staff/public/faculty');
                const academicStaff = response.data; // Backend already filters out library, hostel, etc.

                const groupedData = {};

                academicStaff.forEach((staff) => {
                    const rawDept = staff.department;
                    if (!rawDept) return; // Skip if no department is assigned

                    const upperDept = rawDept.toUpperCase();
                    let fullDeptName = "";

                    // Map short or database names to explicit full names provided by you
                    if (upperDept.includes('CSE') || upperDept.includes('DATA SCIENCE') || upperDept.includes('COMPUTER SCIENCE')) {
                        fullDeptName = 'Computer Science and Engineering (Data Science) (CSE(DS))';
                    } else if (upperDept.includes('ECE') || upperDept.includes('COMMUNICATION') || upperDept.includes('ELECTRONIC')) {
                        fullDeptName = 'Electronics and Communication Engineering(ECE)';
                    } else if (upperDept === 'EE' || upperDept.includes('ELECTRICAL')) {
                        fullDeptName = 'Electrical Engineering (EE)';
                    } else if (upperDept.includes('CECA') || upperDept.includes('COMPUTER APPLICATION')) {
                        fullDeptName = 'Civil With Computer Application (CECA)';
                    } else if (upperDept === 'CE' || upperDept === 'CIVIL' || upperDept.includes('CIVIL ENGINEERING')) {
                        fullDeptName = 'Civil Engineering (CE)';
                    } else if (upperDept === 'ME' || upperDept.includes('MECHANICAL')) {
                        fullDeptName = 'Mechanical Engineering (ME)';
                    } else if (upperDept === 'AS' || upperDept.includes('APPLIED')) {
                        fullDeptName = 'Applied Science';
                    } else {
                        // Skip any department that does not match the academic branches
                        return; 
                    }

                    // Initialize the array if this department is encountered for the first time
                    if (!groupedData[fullDeptName]) {
                        groupedData[fullDeptName] = [];
                    }
                    
                    // Format the role for display purposes
                    let displayDesignation = "Assistant Professor";
                    if (staff.role === 'hod') displayDesignation = "Head of Department";

                    groupedData[fullDeptName].push({
                        id: staff.empId,
                        name: staff.name,
                        designation: displayDesignation,
                        email: staff.email
                    });
                });

                // Convert the grouped object into an array format for rendering
                const formattedDepartments = Object.keys(groupedData).map(deptName => ({
                    name: deptName,
                    faculties: groupedData[deptName]
                }));

                setDepartmentsData(formattedDepartments);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching faculty data:", err);
                setError("Failed to load departments data. Please try again later.");
                setLoading(false);
            }
        };

        fetchDepartmentsData();
    }, []);

    return (
        <div className="home-container">
            <Navbar />

            <div className="breadcrumb-container">
                <div className="breadcrumb-content">
                    <HomeIcon size={16} color="var(--primary-blue)" />
                    <a href="/" className="breadcrumb-link">Home</a>
                    <span>/</span> <span>Academics</span> <span>/</span>
                    <span style={{ color: '#333', fontWeight: '600' }}>Departments</span>
                </div>
            </div>

            <section className="inner-page-section">
                <div className="inner-layout-grid">
                    <PageSidebar menuType="academics" />

                    <main className="page-main-content">
                        <h2 className="page-title">Departments & Faculty</h2>
                        <div className="title-underline"></div>

                        <div className="content-text">
                            <p>Government Engineering College Sheohar offers B.Tech programs in various specialized branches. Click on any department below to view the dedicated faculty members who guide our students towards academic excellence.</p>

                            {loading ? (
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px', color: 'var(--primary-blue)' }}>
                                    <Loader2 className="animate-spin" size={30} /> 
                                    <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>Loading Departments Data...</span>
                                </div>
                            ) : error ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fef2f2', color: '#ef4444', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
                                    <AlertCircle size={20} /> {error}
                                </div>
                            ) : departmentsData.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                                    No faculty records found in the database.
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '30px' }}>
                                    {departmentsData.map((dept, index) => (
                                        <div key={index} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>

                                            {/* Department Header */}
                                            <div
                                                onClick={() => toggleDept(dept.name)}
                                                style={{ padding: '20px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', background: openDept === dept.name ? '#f8faff' : '#fff', transition: 'background 0.3s' }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                    <div style={{ background: 'var(--primary-blue)', color: 'white', padding: '10px', borderRadius: '6px' }}>
                                                        <Network size={20} />
                                                    </div>
                                                    <div>
                                                        <h4 style={{ margin: 0, color: 'var(--primary-blue)', fontSize: '1.15rem' }}>{dept.name}</h4>
                                                        <p style={{ margin: '5px 0 0 0', fontSize: '0.85rem', color: '#666' }}>{dept.faculties.length} Faculty Members</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    {openDept === dept.name ? <ChevronUp size={24} color="var(--bihar-accent)" /> : <ChevronDown size={24} color="#ccc" />}
                                                </div>
                                            </div>

                                            {/* Faculty List */}
                                            {openDept === dept.name && (
                                                <div style={{ padding: '25px', borderTop: '1px solid #eee', background: '#fafbfc' }}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                                                        {dept.faculties.map((faculty, fIndex) => (
                                                            <div key={fIndex} style={{ display: 'flex', gap: '15px', background: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #eaeaea', boxShadow: '0 2px 5px rgba(0,0,0,0.02)', alignItems: 'center' }}>
                                                                
                                                                <div style={{ flexGrow: 1 }}>
                                                                    <h5 style={{ margin: '0 0 5px 0', color: 'var(--text-dark)', fontSize: '1.05rem', lineHeight: '1.2' }}>{faculty.name}</h5>
                                                                    <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--bihar-accent)' }}>{faculty.designation}</p>

                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#666' }}>
                                                                        <Mail size={14} color="#94a3b8" />
                                                                        <span>{faculty.email.toLowerCase()}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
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

export default Departments;
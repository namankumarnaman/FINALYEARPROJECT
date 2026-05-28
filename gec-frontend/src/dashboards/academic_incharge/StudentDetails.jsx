import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    Search, Eye, X, User, Users, GraduationCap, 
    Phone, Mail, Loader2, AlertCircle, Percent
} from "lucide-react";

const StudentDetails = () => {
    const { token } = useAuth();
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [students, setStudents] = useState([]);

    // --- FILTER STATES ---
    const [searchTerm, setSearchTerm] = useState(""); 
    const [branchFilter, setBranchFilter] = useState("All");
    const [semesterFilter, setSemesterFilter] = useState("All");
    const [attendanceFilter, setAttendanceFilter] = useState("All"); // New attendance filter

    // --- MODAL STATE ---
    const [selectedStudent, setSelectedStudent] = useState(null);

    const API_URL = "http://127.0.0.1:5000/api/incharge";

    const branches = ["CSE(DS)", "CE", "CECA", "EE", "ECE", "ME"];
    const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];

    // Fetch REAL Students Data from Database
    const fetchStudents = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const res = await axios.get(`${API_URL}/students`, { headers }); 
            setStudents(res.data);
        } catch (err) {
            console.error("Fetch Error:", err);
            setError("Failed to fetch student details. Ensure backend API is running properly.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchStudents();
    }, [fetchStudents, token]);

    // --- FILTERS LOGIC ---
    const filteredStudents = students.filter(s => {
        const term = searchTerm.toLowerCase();
        // Safe check in case name or registrationNo is missing in DB
        const sName = s.name ? s.name.toLowerCase() : "";
        const sReg = s.registrationNo ? s.registrationNo.toLowerCase() : "";
        
        const matchSearch = sName.includes(term) || sReg.includes(term);
        const matchBranch = branchFilter === "All" || s.branch === branchFilter;
        const matchSem = semesterFilter === "All" || s.semester === semesterFilter;
        
        // Attendance Filter Logic
        let matchAttendance = true;
        const attendance = s.overallAttendance || 0;
        if (attendanceFilter === "under60") {
            matchAttendance = attendance < 60;
        } else if (attendanceFilter === "between60-75") {
            matchAttendance = attendance >= 60 && attendance <= 75;
        } else if (attendanceFilter === "over75") {
            matchAttendance = attendance > 75;
        }
        
        return matchSearch && matchBranch && matchSem && matchAttendance;
    });

    const openProfile = (student) => {
        setSelectedStudent(student);
    };

    const closeProfile = () => {
        setSelectedStudent(null);
    };

    return (
        <DashboardLayout title="Student Directory & Attendance" role="academic_incharge">
            
            {error && (
                <div style={{ padding: '12px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <AlertCircle size={20}/> {error}
                </div>
            )}

            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                {/* HEADER & FILTERS */}
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Users size={24} color="#0284c7" />
                        Students Database
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', background: 'white', fontSize: '0.9rem' }}>
                            <option value="All">All Branches</option>
                            {branches.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                        <select value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', background: 'white', fontSize: '0.9rem' }}>
                            <option value="All">All Semesters</option>
                            {semesters.map(s => <option key={s} value={s}>Sem {s}</option>)}
                        </select>

                        <div style={{ display: 'flex', gap: '5px', padding: '5px', background: '#f1f5f9', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                            <button 
                                onClick={() => setAttendanceFilter("All")} 
                                style={{ padding: '6px 12px', borderRadius: '4px', border: 'none', background: attendanceFilter === "All" ? '#0284c7' : 'white', color: attendanceFilter === "All" ? 'white' : '#475569', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem', transition: 'all 0.2s' }}
                            >
                                All
                            </button>
                            <button 
                                onClick={() => setAttendanceFilter("under60")} 
                                style={{ padding: '6px 12px', borderRadius: '4px', border: 'none', background: attendanceFilter === "under60" ? '#dc2626' : 'white', color: attendanceFilter === "under60" ? 'white' : '#475569', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem', transition: 'all 0.2s' }}
                            >
                                &lt;60%
                            </button>
                            <button 
                                onClick={() => setAttendanceFilter("between60-75")} 
                                style={{ padding: '6px 12px', borderRadius: '4px', border: 'none', background: attendanceFilter === "between60-75" ? '#f59e0b' : 'white', color: attendanceFilter === "between60-75" ? 'white' : '#475569', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem', transition: 'all 0.2s' }}
                            >
                                60-75%
                            </button>
                            <button 
                                onClick={() => setAttendanceFilter("over75")} 
                                style={{ padding: '6px 12px', borderRadius: '4px', border: 'none', background: attendanceFilter === "over75" ? '#16a34a' : 'white', color: attendanceFilter === "over75" ? 'white' : '#475569', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem', transition: 'all 0.2s' }}
                            >
                                &gt;75%
                            </button>
                        </div>

                        <div style={{ position: 'relative', width: '200px' }}>
                            <Search size={16} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                            <input 
                                type="text" 
                                placeholder="Search Name or Reg. No." 
                                value={searchTerm} 
                                onChange={(e) => setSearchTerm(e.target.value)} 
                                style={{ width: '100%', padding: '8px 10px 8px 35px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.9rem' }} 
                            />
                        </div>
                    </div>
                </div>

                {/* TABLE AREA */}
                <div style={{ overflowX: 'auto', padding: '20px' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}><Loader2 className="animate-spin" size={30} style={{margin:'0 auto 10px auto'}}/> Fetching Students...</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f1f5f9', color: '#475569', borderBottom: '2px solid #cbd5e1' }}>
                                    <th style={{ padding: '15px' }}>Sl. No.</th>
                                    <th style={{ padding: '15px' }}>Student Name</th>
                                    <th style={{ padding: '15px' }}>Reg. No.</th>
                                    <th style={{ padding: '15px' }}>Branch</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Sem</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Overall Attd.</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Profile</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.length === 0 ? <tr><td colSpan="7" style={{textAlign:'center', padding:'30px', color:'#94a3b8'}}>No students found in database.</td></tr> :
                                filteredStudents.map((student, index) => (
                                    <tr key={student._id || index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#64748b' }}>{index + 1}</td>
                                        <td style={{ padding: '15px', fontWeight: '600', color: '#334155' }}>{student.name || 'N/A'}</td>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#0f172a' }}>{student.registrationNo || 'N/A'}</td>
                                        <td style={{ padding: '15px' }}>
                                            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>{student.branch || 'N/A'}</span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'center', fontWeight: 'bold', color: '#475569' }}>{student.semester || '-'}</td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            <span style={{ 
                                                fontWeight: 'bold', 
                                                color: (student.overallAttendance || 0) >= 75 ? '#16a34a' : '#dc2626',
                                                background: (student.overallAttendance || 0) >= 75 ? '#dcfce7' : '#fef2f2',
                                                padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem'
                                            }}>
                                                {student.overallAttendance || 0}%
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => openProfile(student)} 
                                                style={{ 
                                                    background: 'white', color: '#0284c7', border: '1px solid #cbd5e1', 
                                                    padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', 
                                                    display: 'inline-flex', alignItems: 'center', gap: '6px', 
                                                    fontSize: '0.85rem', fontWeight: '600', boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                                    transition: 'all 0.2s'
                                                }}
                                                onMouseOver={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                                                onMouseOut={(e) => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                                            >
                                                <Eye size={16} /> View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* ========================================== */}
            {/*   STUDENT PROFILE & ATTENDANCE MODAL */}
            {/* ========================================== */}
            {selectedStudent && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px', backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '850px', borderRadius: '16px', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
                        
                        {/* MODAL HEADER */}
                        <div style={{ background: '#f8fafc', padding: '20px 25px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px', color: '#0f172a' }}>
                                <User size={22} color="#0284c7"/> Student Profile Details
                            </h3>
                            <button onClick={closeProfile} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '5px' }}><X size={24} color="#64748b"/></button>
                        </div>
                        
                        <div style={{ overflowY: 'auto', padding: '25px' }}>
                            {/* TOP SECTION: PROFILE PHOTO & BASIC INFO */}
                            <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', marginBottom: '30px' }}>
                                {/* Profile Photo */}
                                <div style={{ width: '130px', height: '130px', borderRadius: '12px', border: '4px solid #f1f5f9', overflow: 'hidden', flexShrink: 0, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {selectedStudent.profilePic ? (
                                        <img src={selectedStudent.profilePic} alt={selectedStudent.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <User size={60} color="#94a3b8" />
                                    )}
                                </div>

                                {/* Details Grid */}
                                <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Student Name</p>
                                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1rem' }}>{selectedStudent.name || 'N/A'}</h4>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Registration No.</p>
                                        <h4 style={{ margin: 0, color: '#0284c7', fontSize: '1rem' }}>{selectedStudent.registrationNo || 'N/A'}</h4>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Roll No.</p>
                                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1rem' }}>{selectedStudent.rollNo || 'N/A'}</h4>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Branch & Sem</p>
                                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1rem' }}>{selectedStudent.branch || 'N/A'} (Sem {selectedStudent.semester || '-'})</h4>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Email ID</p>
                                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1rem', wordBreak: 'break-all', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Mail size={14} color="#0284c7" /> {selectedStudent.email || 'N/A'}
                                        </h4>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Mobile No.</p>
                                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Phone size={14} color="#0284c7" /> {selectedStudent.mobile || 'N/A'}
                                        </h4>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Overall Attendance</p>
                                        <h4 style={{ margin: 0, color: (selectedStudent.overallAttendance || 0) >= 75 ? '#16a34a' : '#dc2626', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            {selectedStudent.overallAttendance || 0}% <Percent size={16} />
                                        </h4>
                                    </div>
                                </div>
                            </div>

                            {/* PARENT DETAILS SECTION */}
                            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px', marginBottom: '30px' }}>
                                <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                                    <Users size={18} color="#0f172a" /> Parent / Guardian Details
                                </h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: '#64748b' }}>Father's Name</p>
                                        <strong style={{ color: '#334155' }}>{selectedStudent.fatherName || "N/A"}</strong>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: '#64748b' }}>Mother's Name</p>
                                        <strong style={{ color: '#334155' }}>{selectedStudent.motherName || "N/A"}</strong>
                                    </div>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: '#64748b' }}>Parent Mobile No.</p>
                                        <strong style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Phone size={14} color="#0284c7"/> {selectedStudent.parentMobile || "N/A"}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            {/* SUBJECT-WISE ATTENDANCE TABLE */}
                            <div>
                                <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <GraduationCap size={20} color="#0284c7" /> Subject-wise Attendance
                                </h4>
                                <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.9rem' }}>
                                                <th style={{ padding: '12px 15px', borderBottom: '1px solid #cbd5e1' }}>Subject Code</th>
                                                <th style={{ padding: '12px 15px', borderBottom: '1px solid #cbd5e1' }}>Subject Name</th>
                                                <th style={{ padding: '12px 15px', borderBottom: '1px solid #cbd5e1', textAlign: 'center' }}>Classes Held</th>
                                                <th style={{ padding: '12px 15px', borderBottom: '1px solid #cbd5e1', textAlign: 'center' }}>Attended</th>
                                                <th style={{ padding: '12px 15px', borderBottom: '1px solid #cbd5e1', textAlign: 'right' }}>Percentage</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedStudent.subjectAttendance && selectedStudent.subjectAttendance.length > 0 ? (
                                                selectedStudent.subjectAttendance.map((sub, idx) => (
                                                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                        <td style={{ padding: '12px 15px', fontWeight: 'bold', color: '#475569' }}>{sub.subjectCode || 'N/A'}</td>
                                                        <td style={{ padding: '12px 15px', color: '#334155', fontWeight: '500' }}>{sub.subjectName || 'N/A'}</td>
                                                        <td style={{ padding: '12px 15px', textAlign: 'center', color: '#64748b' }}>{sub.total || 0}</td>
                                                        <td style={{ padding: '12px 15px', textAlign: 'center', fontWeight: 'bold', color: '#0f172a' }}>{sub.attended || 0}</td>
                                                        <td style={{ padding: '12px 15px', textAlign: 'right' }}>
                                                            <span style={{ 
                                                                color: (sub.percentage || 0) >= 75 ? '#16a34a' : '#dc2626', 
                                                                fontWeight: 'bold', background: (sub.percentage || 0) >= 75 ? '#dcfce7' : '#fef2f2',
                                                                padding: '3px 8px', borderRadius: '6px', fontSize: '0.85rem'
                                                            }}>
                                                                {sub.percentage || 0}%
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>No attendance records found.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            )}

            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default StudentDetails;
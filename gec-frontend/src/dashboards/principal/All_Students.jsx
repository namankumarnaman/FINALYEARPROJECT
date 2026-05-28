import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Users, Search, Filter, Eye, X, User, Phone, Mail, GraduationCap, Activity, BookOpen, Home, Upload, Download, AlertCircle, Loader2, Trash2, Calendar } from "lucide-react";

// =============================================================================
// COMPONENT: BULK STUDENT UPLOAD
// =============================================================================
const BulkStudentUpload = ({ token, fetchStudents }) => {
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState(null);

    const handleDownloadTemplate = () => {
        // UPDATED EXACT 14 COLUMNS FORMAT
        const headers = "name,rollNo,regNo(Optional or N/A),email,mobile,dob(DD-MM-YYYY),branch,semester,session,gender,fathersName,mothersName,parentMobile,permanentAddress\n";
        const blob = new Blob([headers], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "Student_Bulk_Format.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        setUploading(true);
        setUploadResult(null);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await axios.post("http://127.0.0.1:5000/api/auth/bulk-register-students", formData, {
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" }
            });
            setUploadResult({ type: 'success', text: res.data.message, skipped: res.data.skippedIDs || [] });
            if (fetchStudents) fetchStudents();
        } catch (error) {
            setUploadResult({ type: 'error', text: error.response?.data?.message || "Upload failed. Check if CSV matches the 14-column format." });
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    return (
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                    <h4 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Upload size={18} color="#0284c7" /> Bulk Student Registration
                    </h4>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Upload CSV to pre-approve and register multiple students instantly.</p>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handleDownloadTemplate} style={{ background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', transition: '0.2s' }}>
                        <Download size={16} /> Download Format
                    </button>

                    <input type="file" accept=".csv" style={{ display: 'none' }} ref={fileInputRef} onChange={handleFileUpload} />

                    <button onClick={() => fileInputRef.current.click()} disabled={uploading} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', transition: '0.2s', opacity: uploading ? 0.7 : 1 }}>
                        {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                        {uploading ? 'Processing Data...' : 'Bulk Student Registration'}
                    </button>
                </div>
            </div>

            {/* 🌟 DYNAMIC ALERT BOX FOR SKIPPED DUPLICATES */}
            {uploadResult && (
                <div style={{ marginTop: '15px', padding: '15px', borderRadius: '8px', background: uploadResult.type === 'success' ? '#f0fdf4' : '#fef2f2', border: `1px solid ${uploadResult.type === 'success' ? '#bbf7d0' : '#fca5a5'}` }}>
                    <strong style={{ color: uploadResult.type === 'success' ? '#16a34a' : '#dc2626', display: 'block', marginBottom: '5px', fontSize: '1.05rem' }}>
                        {uploadResult.text}
                    </strong>
                    {uploadResult.skipped?.length > 0 && (
                        <div style={{ fontSize: '0.85rem', color: '#b45309', marginTop: '10px', background: '#fffbeb', padding: '10px', borderRadius: '6px', border: '1px solid #fde68a' }}>
                            <strong style={{ display: 'block', marginBottom: '4px' }}><AlertCircle size={14} style={{ display: 'inline', marginBottom: '-2px' }} /> ALREADY REGISTERED IDs SKIPPED:</strong>
                            {uploadResult.skipped.join(' | ')}
                        </div>
                    )}
                </div>
            )}

            {/* 🌟 PROFESSIONAL WARNING NOTE */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', background: '#fffbeb', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #f59e0b', marginTop: '15px' }}>
                <AlertCircle size={18} color="#d97706" style={{ marginTop: '2px', flexShrink: 0 }} />
                <div style={{ margin: 0, fontSize: '0.85rem', color: '#92400e', lineHeight: '1.7' }}>
                    <strong>CRITICAL INSTRUCTIONS FOR UPLOAD:</strong>
                    <br />
                    • <strong>Exact 14 Columns:</strong> Do not add, delete, or rename columns from the downloaded format.
                    <br />
                    • <strong>Address Rule:</strong> DO NOT USE COMMAS (,) inside the address field (e.g., use "Patna Bihar" instead of "Patna, Bihar") to avoid breaking the CSV layout.
                    <br />
                    • <strong>Session Format:</strong> Must be <strong>YYYY-YYYY</strong> (e.g., 2022-2026).
                    <br />
                    • <strong>Registration No:</strong> If a student has no Reg No, write <strong>N/A</strong>. The system will map their Roll No as the primary ID.
                    <br />
                    • <strong>Default Password:</strong> Set automatically to <strong>Student@1234</strong>.
                </div>
            </div>
        </div>
    );
};


// =============================================================================
// MAIN COMPONENT: ALL STUDENTS DIRECTORY
// =============================================================================
const All_Students = () => {
    const { token } = useAuth();

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [filterBranch, setFilterBranch] = useState("All");
    const [filterSemester, setFilterSemester] = useState("All");
    const [filterSession, setFilterSession] = useState("All");
    const [filterhostelStatus, setfilterhostelStatus] = useState("All");

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentAttendance, setStudentAttendance] = useState([]);
    const [attendanceLoading, setAttendanceLoading] = useState(false);

    const getOrdinal = (n) => {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    const fetchStudents = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:5000/api/student/approved", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(response.data);
        } catch (err) {
            setError("Failed to load student directory.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchStudents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const handleDeleteStudent = async (id, name) => {
        if (window.confirm(`⚠️ DANGER: Are you sure you want to permanently delete "${name}" from the institution records? This action cannot be undone.`)) {
            try {
                await axios.delete(`http://127.0.0.1:5000/api/student/delete/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Student record deleted successfully.");
                setStudents(students.filter(s => s._id !== id));
            } catch (err) {
                alert("Failed to delete student. Please try again.");
            }
        }
    };

    const handleViewStudent = async (student) => {
        setSelectedStudent(student);
        setAttendanceLoading(true);
        setStudentAttendance([]);

        try {
            const response = await axios.get(`http://127.0.0.1:5000/api/attendance/student/${student._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudentAttendance(response.data);
        } catch (err) {
            console.error("Failed to load attendance", err);
        } finally {
            setAttendanceLoading(false);
        }
    };

    const closeModal = () => setSelectedStudent(null);

    const processAttendance = () => {
        const summary = {};
        let totalClasses = 0;
        let totalPresent = 0;

        studentAttendance.forEach(record => {
            totalClasses++;
            if (record.status === 'Present') totalPresent++;

            if (!summary[record.subject]) summary[record.subject] = { total: 0, att: 0 };
            summary[record.subject].total += 1;
            if (record.status === "Present") summary[record.subject].att += 1;
        });

        const overallPerc = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;

        const subjectWise = Object.keys(summary).map(sub => ({
            name: sub,
            total: summary[sub].total,
            att: summary[sub].att,
            perc: Math.round((summary[sub].att / summary[sub].total) * 100)
        }));

        return { overallPerc, totalClasses, subjectWise };
    };

    const availableSessions = Array.from(new Set(students.map(s => s.session))).filter(Boolean).sort().reverse();

    const filteredStudents = students.filter(s => {
        const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.regNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.rollNo?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchBranch = filterBranch === "All" || s.branch === filterBranch;
        const matchSem = filterSemester === "All" || s.semester.toString() === filterSemester;
        const matchSession = filterSession === "All" || s.session === filterSession;

        const matchAcc = filterhostelStatus === "All" ||
            (filterhostelStatus === "Hosteler" && s.hostelStatus?.toLowerCase().includes("hostel")) ||
            (filterhostelStatus === "Day Scholar" && (!s.hostelStatus || !s.hostelStatus.toLowerCase().includes("hostel")));

        return matchSearch && matchBranch && matchSem && matchSession && matchAcc;
    });

    const attSummary = selectedStudent ? processAttendance() : null;

    return (
        <DashboardLayout title="Student Directory" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column' }}>

                <BulkStudentUpload token={token} fetchStudents={fetchStudents} />

                <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div className="card-header" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Users size={24} color="#0284c7" />
                        <div>
                            <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>Institutional Master Roster</h4>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Comprehensive directory of all officially verified and active students across the institution.</p>
                        </div>
                    </div>

                    <div style={{ padding: '20px', display: 'flex', flexWrap: 'wrap', gap: '15px', background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
                        <div style={{ flex: '1', minWidth: '250px', position: 'relative' }}>
                            <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                            <input type="text" placeholder="Search Name, Reg No or Roll No..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <Filter size={16} color="#64748b" />
                            <select value={filterBranch} onChange={(e) => setFilterBranch(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Branches</option>
                                <option value="CE">CE</option>
                                <option value="EE">EE</option>
                                <option value="ECE">ECE</option>
                                <option value="ME">ME</option>
                                <option value="CSE(DS)">CSE(DS)</option>
                                <option value="CECA">CECA</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <GraduationCap size={16} color="#64748b" />
                            <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Semesters</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>{getOrdinal(s)} Sem</option>)}
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <Calendar size={16} color="#64748b" />
                            <select value={filterSession} onChange={(e) => setFilterSession(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Sessions</option>
                                {availableSessions.map(sess => <option key={sess} value={sess}>{sess}</option>)}
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <Home size={16} color="#64748b" />
                            <select value={filterhostelStatus} onChange={(e) => setfilterhostelStatus(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Accomm.</option>
                                <option value="Hosteler">Hosteller</option>
                                <option value="Day Scholar">Day Scholar</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
                        {loading ? <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>Loading students...</p> : error ? <p style={{ textAlign: 'center', color: '#ef4444', padding: '20px' }}>{error}</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                                        <th style={{ padding: '15px', width: '60px' }}>Sl No.</th>
                                        <th style={{ padding: '15px' }}>ID (Reg/Roll)</th>
                                        <th style={{ padding: '15px' }}>Student Name</th>
                                        <th style={{ padding: '15px' }}>Branch</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Semester</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Session</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Accommodation</th>
                                        <th style={{ padding: '15px', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStudents.length === 0 ? (
                                        <tr><td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>No verified students found matching the criteria.</td></tr>
                                    ) : (
                                        filteredStudents.map((student, index) => {
                                
                                            const isHosteler = student.hostelStatus?.toLowerCase().includes('hostel');
                                            return (
                                                <tr key={student._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                    <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{index + 1}</td>

                                                    <td style={{ padding: '15px', color: '#475569', fontWeight: '600' }}>
                                                        {student.regNo && student.regNo !== "N/A" ? (
                                                            <>
                                                                <div style={{ fontWeight: '700', color: '#0f172a' }}>{student.regNo}</div>
                                                                {student.rollNo && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Roll: {student.rollNo}</div>}
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div style={{ fontWeight: '700', color: '#0f172a' }}>{student.rollNo}</div>
                                                                <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 'bold', marginTop: '2px' }}>(Roll No. Mapped)</div>
                                                            </>
                                                        )}
                                                    </td>

                                                    <td style={{ padding: '15px', fontWeight: '700', color: '#334155' }}>{student.name}</td>
                                                    <td style={{ padding: '15px' }}>
                                                        <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '600' }}>{student.branch}</span>
                                                    </td>
                                                    <td style={{ padding: '15px', textAlign: 'center', fontWeight: '700', color: '#0284c7' }}>{getOrdinal(student.semester)}</td>
                                                    <td style={{ padding: '15px', textAlign: 'center', color: '#475569' }}>{student.session}</td>
                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        <span style={{
                                                            background: isHosteler ? '#ede9fe' : '#f1f5f9',
                                                            color: isHosteler ? '#6d28d9' : '#64748b',
                                                            padding: '4px 8px',
                                                            borderRadius: '4px',
                                                            fontSize: '0.85rem',
                                                            fontWeight: '600'
                                                        }}>
                                                            {isHosteler ? 'Hosteller' : 'Day Scholar'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '15px', textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                            <button onClick={() => handleViewStudent(student)} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }} title="View Profile">
                                                                <Eye size={14} /> View
                                                            </button>
                                                            <button onClick={() => handleDeleteStudent(student._id, student.name)} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }} title="Delete Student">
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* MEGA STUDENT PROFILE MODAL */}
                {selectedStudent && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                        <div style={{ background: '#f8fafc', borderRadius: '12px', width: '95%', maxWidth: '900px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>

                            <div style={{ padding: '20px 25px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '12px 12px 0 0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>

                                    <div style={{ background: '#e0f2fe', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                        {selectedStudent.profilePic ? (
                                            <img src={`http://127.0.0.1:5000${selectedStudent.profilePic}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <User size={28} color="#0284c7" />
                                        )}
                                    </div>

                                    <div>
                                        <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.4rem', fontWeight: '800' }}>{selectedStudent.name}</h3>

                                        {/*  SMART ID IN HEADER WITH ACCOMMODATION BADGE */}
                                        <p style={{ margin: '4px 0 0 0', color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <span style={{ color: '#0f172a', fontWeight: '700' }}>
                                                Reg: {selectedStudent.regNo !== "N/A" ? selectedStudent.regNo : <span style={{ color: '#ef4444' }}>Pending</span>}
                                            </span>
                                            <span style={{ color: '#cbd5e1' }}>|</span>
                                            <span style={{ color: '#0284c7', fontWeight: '700' }}>
                                                Roll: {selectedStudent.rollNo || "N/A"}
                                            </span>
                                            <span style={{ color: '#cbd5e1' }}>|</span>
                                            Session: {selectedStudent.session}
                                            <span style={{ color: '#cbd5e1' }}>|</span>
                                            <span style={{
                                                
                                                background: selectedStudent.hostelStatus?.toLowerCase().includes('hostel') ? '#ede9fe' : '#f1f5f9',
                                                color: selectedStudent.hostelStatus?.toLowerCase().includes('hostel') ? '#6d28d9' : '#64748b',
                                                padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700'
                                            }}>
                                                {selectedStudent.hostelStatus?.toLowerCase().includes('hostel') ? 'Hosteller' : 'Day Scholar'}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                                <button onClick={closeModal} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', color: '#64748b', display: 'flex' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <div style={{ padding: '25px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '25px' }}>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>

                                    <div style={{ background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                            <GraduationCap size={18} color="#0284c7" /> Academic Profile
                                        </h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>Branch</p><p style={{ margin: '2px 0 0 0', color: '#0284c7', fontWeight: '700' }}>{selectedStudent.branch}</p></div>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>Current Semester</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '700' }}>{getOrdinal(selectedStudent.semester)} Semester</p></div>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>Current CGPA</p><p style={{ margin: '2px 0 0 0', color: '#16a34a', fontWeight: '700', background: '#f0fdf4', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', border: '1px solid #bbf7d0' }}>{selectedStudent.cgpa ? selectedStudent.cgpa : "Not Updated"}</p></div>
                                        </div>
                                    </div>

                                    <div style={{ background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}><User size={18} color="#0284c7" /> Personal Information</h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>DOB</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600' }}>{selectedStudent.dob}</p></div>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>Gender</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600' }}>{selectedStudent.gender}</p></div>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}><Phone size={12} /> Mobile</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600' }}>{selectedStudent.mobile}</p></div>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}><Mail size={12} /> Email</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600', wordBreak: 'break-all' }}>{selectedStudent.email}</p></div>
                                        </div>
                                    </div>

                                    {/* Family & Address Details Section */}
                                    <div style={{ background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', gridColumn: '1 / -1' }}>
                                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                            <Home size={18} color="#0284c7" /> Family & Address Details
                                        </h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>Father's Name</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600' }}>{selectedStudent.fathersName || "N/A"}</p></div>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>Mother's Name</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600' }}>{selectedStudent.mothersName || "N/A"}</p></div>
                                            <div><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}><Phone size={12} /> Parent's Mobile</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600' }}>{selectedStudent.parentMobile || "N/A"}</p></div>
                                            <div style={{ gridColumn: '1 / -1' }}><p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>Permanent Address</p><p style={{ margin: '2px 0 0 0', color: '#334155', fontWeight: '600' }}>{selectedStudent.address || "N/A"}</p></div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                        <h4 style={{ margin: 0, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}><Activity size={18} color="#0284c7" /> Attendance Records</h4>
                                        {!attendanceLoading && attSummary && (
                                            <span style={{ background: attSummary.overallPerc >= 75 ? '#f0fdf4' : '#fef2f2', color: attSummary.overallPerc >= 75 ? '#16a34a' : '#ef4444', padding: '4px 12px', borderRadius: '20px', fontWeight: '700', fontSize: '0.85rem', border: `1px solid ${attSummary.overallPerc >= 75 ? '#86efac' : '#fca5a5'}` }}>
                                                Overall: {attSummary.overallPerc}% ({attSummary.totalClasses} Classes)
                                            </span>
                                        )}
                                    </div>
                                    {attendanceLoading ? (
                                        <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>Calculating attendance data...</p>
                                    ) : attSummary?.totalClasses === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>No attendance records found for this student.</p>
                                    ) : (
                                        <div style={{ overflowX: 'auto' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                                <thead>
                                                    <tr style={{ background: '#f8fafc', color: '#475569', fontSize: '0.85rem' }}>
                                                        <th style={{ padding: '10px', borderBottom: '2px solid #e2e8f0' }}>Subject</th>
                                                        <th style={{ padding: '10px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Total</th>
                                                        <th style={{ padding: '10px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Attended</th>
                                                        <th style={{ padding: '10px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Percentage</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {attSummary.subjectWise.map((sub, i) => (
                                                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                            <td style={{ padding: '12px 10px', fontWeight: '600', color: '#334155' }}><BookOpen size={12} style={{ marginRight: '6px', color: '#94a3b8' }} />{sub.name}</td>
                                                            <td style={{ padding: '12px 10px', textAlign: 'center', color: '#64748b' }}>{sub.total}</td>
                                                            <td style={{ padding: '12px 10px', textAlign: 'center', fontWeight: '600', color: '#0369a1' }}>{sub.att}</td>
                                                            <td style={{ padding: '12px 10px', textAlign: 'center' }}><span style={{ fontWeight: '700', color: sub.perc >= 75 ? '#16a34a' : '#ef4444' }}>{sub.perc}%</span></td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default All_Students;
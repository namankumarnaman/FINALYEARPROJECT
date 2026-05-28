import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Search, Filter, Eye, Download, X, BarChart2, AlertCircle, RefreshCw, Trash2, ShieldAlert, PlusCircle, Calendar } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodStudents = () => {
    const { token, user } = useAuth();

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSem, setSelectedSem] = useState("All");
    const [selectedSession, setSelectedSession] = useState("All"); // 🌟 NEW: Session Filter State
    const [attFilter, setAttFilter] = useState("All");

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [subjectAcademicData, setSubjectAcademicData] = useState([]);
    const [loadingProfile, setLoadingProfile] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    // Medical Leave State
    const [medicalInput, setMedicalInput] = useState("");
    const [isEditingMedical, setIsEditingMedical] = useState(false);
    const [medicalLoading, setMedicalLoading] = useState(false);

    const fetchStudentsData = useCallback(async () => {
        try {
            const stuResponse = await axios.get("http://127.0.0.1:5000/api/student/approved", {
                headers: { Authorization: `Bearer ${token}` }
            });

            const attResponse = await axios.get("http://127.0.0.1:5000/api/attendance/monitor?branch=All&semester=All", {
                headers: { Authorization: `Bearer ${token}` }
            });

            const allStudents = stuResponse.data;
            const allAttendance = attResponse.data;
            const hodDept = user?.department;

            const allowedDepts = (hodDept === 'CE' || hodDept === 'CECA') ? ['CE', 'CECA'] : [hodDept];

            const deptStudents = allStudents
                .filter(student => allowedDepts.includes(student.branch))
                .map(student => {
                    const attRecord = allAttendance.find(a => a._id === student._id);
                    const baseAtt = attRecord ? attRecord.percentage : 0;
                    const medLeave = student.medicalLeave || 0;

                    return {
                        ...student,
                        baseAttendance: baseAtt,
                        medicalLeave: medLeave,
                        attendancePercent: Math.min(baseAtt + medLeave, 100),
                        totalClasses: attRecord ? attRecord.totalClasses : 0,
                        attendedClasses: attRecord ? attRecord.attendedClasses : 0
                    };
                });

            setStudents(deptStudents);
            setError("");
        } catch (err) {
            setError("Failed to load students data.");
        } finally {
            setLoading(false);
        }
    }, [token, user]);

    useEffect(() => {
        if (token && user) fetchStudentsData();
    }, [token, user, fetchStudentsData]);

    const handleDeleteStudent = async (id, name) => {
        if (window.confirm(`⚠️ WARNING: Are you sure you want to permanently delete "${name}" from the college system? This action cannot be undone.`)) {
            try {
                await axios.delete(`http://127.0.0.1:5000/api/student/delete/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Student deleted successfully.");
                setStudents(students.filter(s => s._id !== id));
            } catch (err) {
                alert("Failed to delete student. Please try again.");
            }
        }
    };

    // 🌟 Extract unique sessions for the dropdown filter
    const availableSessions = Array.from(new Set(students.map(s => s.session))).filter(Boolean).sort((a, b) => b.localeCompare(a));

    const filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.regNo?.toLowerCase().includes(searchTerm.toLowerCase()) || 
            student.rollNo?.toLowerCase().includes(searchTerm.toLowerCase());
            
        const matchesSem = selectedSem === "All" || student.semester.toString() === selectedSem;
        const matchesSession = selectedSession === "All" || student.session === selectedSession; // 🌟 Apply Session Filter

        let matchesAtt = true;
        if (attFilter === "< 60") matchesAtt = student.attendancePercent < 60;
        else if (attFilter === "< 75") matchesAtt = student.attendancePercent >= 60 && student.attendancePercent < 75;
        else if (attFilter === ">= 75") matchesAtt = student.attendancePercent >= 75;

        return matchesSearch && matchesSem && matchesSession && matchesAtt;
    });

    const handleViewProfile = async (student) => {
        setSelectedStudent(student);
        setMedicalInput(student.medicalLeave || 0);
        setIsEditingMedical(false);
        setLoadingProfile(true);

        try {
            const attRes = await axios.get(`http://127.0.0.1:5000/api/attendance/student/${student._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const records = attRes.data;

            let marksData = [];
            try {
                const marksRes = await axios.get(`http://127.0.0.1:5000/api/academic/student-marks/${student._id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                marksData = marksRes.data;
            } catch (e) {
                console.error("Marks not fetched yet", e);
            }

            const summary = {};
            records.forEach(record => {
                if (!summary[record.subject]) summary[record.subject] = { total: 0, att: 0 };
                summary[record.subject].total += 1;
                if (record.status === 'Present') summary[record.subject].att += 1;
            });

            const allSubjects = new Set();
            records.forEach(r => allSubjects.add(r.subject));
            marksData.forEach(m => allSubjects.add(m.subject));

            const mergedData = Array.from(allSubjects).map(sub => {
                const subAtt = summary[sub] || { total: 0, att: 0 };
                const perc = subAtt.total > 0 ? Math.round((subAtt.att / subAtt.total) * 100) : 0;
                const subMarks = marksData.find(m => m.subject === sub);

                return {
                    subject: sub,
                    totalClasses: subAtt.total,
                    attended: subAtt.att,
                    percentage: perc,
                    attMarks: subMarks ? subMarks.attendanceMarks : "--",
                    assignment: subMarks ? subMarks.assignment : "--",
                    midTerm: subMarks ? subMarks.midTerm : "--",
                    totalMarks: subMarks ? subMarks.total : "--"
                };
            });

            setSubjectAcademicData(mergedData);
        } catch (err) {
            console.error("Failed to load profile data:", err);
        } finally {
            setLoadingProfile(false);
        }
    };

    const handleSaveMedical = async () => {
        const val = parseInt(medicalInput);
        if (isNaN(val) || val < 0 || val > 15) return alert("Medical leave must be between 0% and 15%.");

        setMedicalLoading(true);
        try {
            await axios.put(`http://127.0.0.1:5000/api/academic/update-medical/${selectedStudent._id}`,
                { medicalLeave: val },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            alert("Medical allowance updated successfully!");
            setIsEditingMedical(false);

            const effectiveAtt = Math.min(selectedStudent.baseAttendance + val, 100);
            const updatedStudent = { ...selectedStudent, medicalLeave: val, attendancePercent: effectiveAtt };
            setSelectedStudent(updatedStudent);
            setStudents(students.map(s => s._id === selectedStudent._id ? updatedStudent : s));
        } catch (err) {
            alert("Failed to update medical leave.");
        } finally {
            setMedicalLoading(false);
        }
    };

    const closeModal = () => {
        setSelectedStudent(null);
        setSubjectAcademicData([]);
    };

    const downloadCSV = async () => {
        if (filteredStudents.length === 0) return alert("No data to download!");
        setIsDownloading(true);
        try {
            const detailedStudents = await Promise.all(filteredStudents.map(async (student) => {
                try {
                    const res = await axios.get(`http://127.0.0.1:5000/api/attendance/student/${student._id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    const records = res.data;
                    const subjectSummary = {};
                    records.forEach(record => {
                        if (!subjectSummary[record.subject]) subjectSummary[record.subject] = { total: 0, att: 0 };
                        subjectSummary[record.subject].total += 1;
                        if (record.status === 'Present') subjectSummary[record.subject].att += 1;
                    });
                    const subjectWise = {};
                    Object.keys(subjectSummary).forEach(sub => {
                        subjectWise[sub] = Math.round((subjectSummary[sub].att / subjectSummary[sub].total) * 100);
                    });
                    return { ...student, subjectWise };
                } catch (err) {
                    return { ...student, subjectWise: {} };
                }
            }));

            const allSubjects = new Set();
            detailedStudents.forEach(s => {
                Object.keys(s.subjectWise).forEach(sub => allSubjects.add(sub));
            });
            const subjectColumns = Array.from(allSubjects).sort();

            let csvContent = "data:text/csv;charset=utf-8,Sl No,ID (Reg/Roll),Name,Semester,Session,Overall Attendance (%)\n";
            
            // Header Row Setup
            let headerRow = "Sl No,ID (Reg/Roll),Name,Semester,Session,Overall Attendance (%)";
            subjectColumns.forEach(sub => headerRow += `,${sub} (%)`);
            csvContent = "data:text/csv;charset=utf-8," + headerRow + "\n";

            // Populate rows
            detailedStudents.forEach((s, i) => {
                const displayId = (s.regNo && s.regNo !== "N/A") ? s.regNo : s.rollNo;
                let row = `${i + 1},${displayId},${s.name},${s.semester},${s.session},${s.attendancePercent}`;
                subjectColumns.forEach(sub => {
                    const perc = s.subjectWise[sub] !== undefined ? s.subjectWise[sub] : "N/A";
                    row += `,${perc}`;
                });
                csvContent += row + "\n";
            });

            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `Students_Attendance_${user?.department}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Error generating CSV:", error);
            alert("Failed to generate detailed Excel file.");
        } finally {
            setIsDownloading(false);
        }
    };

    const getAttColor = (percent) => {
        if (percent >= 75) return { bg: '#dcfce7', text: '#16a34a' };
        if (percent >= 60) return { bg: '#fef3c7', text: '#d97706' };
        return { bg: '#fef2f2', text: '#ef4444' };
    };

    return (
        <DashboardLayout title="Student Management" role="hod">
            <div className="card">
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h4>Department Students ({user?.department === 'CE' || user?.department === 'CECA' ? 'CE & CECA' : user?.department})</h4>
                    <button onClick={downloadCSV} disabled={isDownloading} style={{ background: isDownloading ? '#94a3b8' : 'var(--primary)', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: isDownloading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                        {isDownloading ? <RefreshCw size={16} className="animate-spin" /> : <Download size={16} />} Download CSV
                    </button>
                </div>

                <div style={{ padding: '15px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Session Filter */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px 10px' }}>
                        <Calendar size={16} color="#64748b" />
                        <select value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)} style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.85rem', color: 'var(--text-dark)' }}>
                            <option value="All">All Sessions</option>
                            {availableSessions.map(sess => <option key={sess} value={sess}>{sess}</option>)}
                        </select>
                    </div>
                    {/* Semester Filter */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px 10px' }}>
                        <Filter size={16} color="#64748b" />
                        <select value={selectedSem} onChange={(e) => setSelectedSem(e.target.value)} style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.85rem', color: 'var(--text-dark)' }}>
                            <option value="All">All Semesters</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => <option key={sem} value={sem}>Semester {sem}</option>)}
                        </select>
                    </div>
                    {/* Attendance Filter */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px 10px' }}>
                        <BarChart2 size={16} color="#64748b" />
                        <select value={attFilter} onChange={(e) => setAttFilter(e.target.value)} style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.85rem', color: 'var(--text-dark)' }}>
                            <option value="All">All Attendance</option>
                            <option value=">= 75">≥ 75% (Safe)</option>
                            <option value="< 75">&lt; 75% (Warning)</option>
                            <option value="< 60">&lt; 60% (Critical)</option>
                        </select>
                    </div>
                    {/* Search Input */}
                    <div style={{ display: 'flex', alignItems: 'center', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px 10px', flexGrow: 1, maxWidth: '300px' }}>
                        <Search size={16} color="#94a3b8" />
                        <input type="text" placeholder="Search ID, Roll or Name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', fontSize: '0.85rem', width: '100%' }} />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>Loading students data...</p>
                    ) : error ? (
                        <p style={{ textAlign: 'center', padding: '20px', color: '#ef4444', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '5px' }}><AlertCircle size={18} /> {error}</p>
                    ) : filteredStudents.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>No students found matching your filters.</p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderBottom: '2px solid var(--primary)' }}>
                                    <th style={{ padding: '15px', width: '70px' }}>Sl No.</th>
                                    <th style={{ padding: '15px' }}>ID (Reg/Roll)</th>
                                    <th style={{ padding: '15px' }}>Name</th>
                                    <th style={{ padding: '15px' }}>Semester</th>
                                    <th style={{ padding: '15px' }}>Session</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Overall Attendance</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map((student, idx) => {
                                    const attStyle = getAttColor(student.attendancePercent);
                                    return (
                                        <tr key={student._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{idx + 1}</td>
                                            
                                            {/* 🌟 Smart ID Rendering Logic */}
                                            <td style={{ padding: '15px', fontWeight: '600', color: 'var(--primary)' }}>
                                                {student.regNo && student.regNo !== "N/A" ? student.regNo : student.rollNo}
                                                {(!student.regNo || student.regNo === "N/A") && (
                                                    <div style={{ fontSize: '0.7rem', color: '#ef4444', marginTop: '2px', fontWeight: 'bold' }}>(Roll No. Mapped)</div>
                                                )}
                                            </td>

                                            <td style={{ padding: '15px', fontWeight: '700', color: 'var(--text-dark)' }}>{student.name}</td>
                                            <td style={{ padding: '15px', color: '#475569' }}>Sem {student.semester}</td>
                                            <td style={{ padding: '15px', color: '#475569' }}>{student.session}</td>
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700', background: attStyle.bg, color: attStyle.text }}>
                                                    {student.attendancePercent}%
                                                </span>
                                                {student.medicalLeave > 0 && <div style={{ fontSize: '0.7rem', color: '#0284c7', marginTop: '4px', fontWeight: 'bold' }}>(+{student.medicalLeave}% Medical)</div>}
                                            </td>
                                            <td style={{ padding: '15px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <button onClick={() => handleViewProfile(student)} style={{ background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0284c7', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}>
                                                    <Eye size={14} /> View
                                                </button>
                                                <button onClick={() => handleDeleteStudent(student._id, student.name)} style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {selectedStudent && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '95%', maxWidth: '850px', borderRadius: '12px', padding: '25px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                {selectedStudent.profilePic ? (
                                    <img
                                        src={`http://127.0.0.1:5000${selectedStudent.profilePic}`}
                                        alt="Profile"
                                        style={{ width: '65px', height: '65px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                                    />
                                ) : (
                                    <div style={{ width: '65px', height: '65px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.8rem', fontWeight: 'bold' }}>
                                        {selectedStudent.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <h3 style={{ margin: '0 0 5px 0', color: 'var(--text-dark)' }}>{selectedStudent.name}</h3>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                                        ID: <strong>{(selectedStudent.regNo && selectedStudent.regNo !== "N/A") ? selectedStudent.regNo : selectedStudent.rollNo}</strong> • {selectedStudent.branch} (Sem {selectedStudent.semester})
                                    </p>
                                    <p style={{ margin: '3px 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                                        {selectedStudent.email} • +91 {selectedStudent.mobile}
                                    </p>
                                </div>
                            </div>
                            <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '15px', display: 'flex', justifyContent: 'space-around', marginBottom: '20px' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Overall</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: getAttColor(selectedStudent.attendancePercent).text }}>{selectedStudent.attendancePercent}%</div>
                            </div>
                            <div style={{ width: '1px', background: '#cbd5e1' }}></div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Classes</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-dark)' }}>{selectedStudent.totalClasses}</div>
                            </div>
                            <div style={{ width: '1px', background: '#cbd5e1' }}></div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Attended</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#16a34a' }}>{selectedStudent.attendedClasses}</div>
                            </div>
                        </div>

                        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <div>
                                <h5 style={{ margin: 0, color: '#92400e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <ShieldAlert size={16} /> Medical Adjustment (Max 15%)
                                </h5>
                                <div style={{ marginTop: '5px', fontSize: '0.85rem', color: '#b45309' }}>
                                    Base: <strong>{selectedStudent.baseAttendance}%</strong> &nbsp;|&nbsp; Medical: <strong>+{selectedStudent.medicalLeave}%</strong>
                                </div>
                            </div>
                            <div>
                                {isEditingMedical ? (
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                        <input
                                            type="number"
                                            min="0"
                                            max="15"
                                            value={medicalInput}
                                            onChange={(e) => setMedicalInput(e.target.value)}
                                            style={{ width: '60px', padding: '5px', borderRadius: '4px', border: '1px solid #0284c7', outline: 'none', fontWeight: 'bold' }}
                                        />
                                        <span style={{ fontWeight: 'bold', color: '#0284c7', fontSize: '0.95rem', marginRight: '5px' }}>%</span>

                                        <button
                                            onClick={handleSaveMedical}
                                            disabled={medicalLoading}
                                            style={{ background: '#10b981', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                                        >
                                            {medicalLoading ? '...' : 'Save'}
                                        </button>
                                        <button
                                            onClick={() => setIsEditingMedical(false)}
                                            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setIsEditingMedical(true)}
                                        style={{ background: 'white', border: '1px solid #fde68a', color: '#92400e', padding: '6px 12px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem' }}
                                    >
                                        <PlusCircle size={14} /> Add Leave
                                    </button>
                                )}
                            </div>
                        </div>

                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', marginBottom: '15px' }}>
                            <BarChart2 size={18} /> Subject-wise Breakdown
                        </h4>

                        {loadingProfile ? (
                            <p style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center' }}>Loading records...</p>
                        ) : subjectAcademicData.length === 0 ? (
                            <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
                                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>No records found for this student.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'center' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9', color: '#475569' }}>
                                            <th style={{ padding: '10px', textAlign: 'left', borderBottom: '1px solid #cbd5e1' }}>Sl No.</th>
                                            <th style={{ padding: '10px', textAlign: 'left', borderBottom: '1px solid #cbd5e1' }}>Subject Name</th>
                                            <th style={{ padding: '10px', borderBottom: '1px solid #cbd5e1' }}>Total</th>
                                            <th style={{ padding: '10px', borderBottom: '1px solid #cbd5e1' }}>Present</th>
                                            <th style={{ padding: '10px', borderBottom: '1px solid #cbd5e1' }}>%</th>
                                            <th style={{ padding: '10px', borderBottom: '1px solid #cbd5e1', background: '#e0f2fe' }}>Att. Marks</th>
                                            <th style={{ padding: '10px', borderBottom: '1px solid #cbd5e1', background: '#fef3c7' }}>Assign.</th>
                                            <th style={{ padding: '10px', borderBottom: '1px solid #cbd5e1', background: '#eef2ff' }}>Mid-Term</th>
                                            <th style={{ padding: '10px', borderBottom: '1px solid #cbd5e1', background: '#dcfce7', color: '#16a34a' }}>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {subjectAcademicData.map((data, index) => (
                                            <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '12px 10px', fontWeight: '600', color: '#94a3b8', textAlign: 'left' }}>{index + 1}</td>
                                                <td style={{ padding: '12px 10px', color: 'var(--text-dark)', fontWeight: '700', textAlign: 'left' }}>{data.subject}</td>
                                                <td style={{ padding: '12px 10px', color: '#64748b' }}>{data.totalClasses}</td>
                                                <td style={{ padding: '12px 10px', color: '#16a34a', fontWeight: '700' }}>{data.attended}</td>
                                                <td style={{ padding: '12px 10px', fontWeight: 'bold', color: getAttColor(data.percentage).text }}>
                                                    {data.percentage}%
                                                </td>
                                                <td style={{ padding: '12px 10px', fontWeight: 'bold', background: '#f0f9ff' }}>{data.attMarks}</td>
                                                <td style={{ padding: '12px 10px', fontWeight: 'bold', background: '#fffbeb' }}>{data.assignment}</td>
                                                <td style={{ padding: '12px 10px', fontWeight: 'bold', background: '#f5f3ff' }}>{data.midTerm}</td>
                                                <td style={{ padding: '12px 10px', fontWeight: '900', background: '#f0fdf4', color: '#16a34a', fontSize: '1rem' }}>{data.totalMarks}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default HodStudents;
import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Eye, CheckCircle, XCircle, AlertCircle, X, User, GraduationCap, Phone, Mail, Calendar, MapPin, Hash, Clock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodApprovals = () => {
    const { token, user } = useAuth();
    
    const [pendingStudents, setPendingStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedStudent, setSelectedStudent] = useState(null);

    const fetchPendingStudents = async () => {
        try {
            const response = await axios.get(`http://127.0.0.1:5000/api/student/pending?branch=${user?.department}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPendingStudents(response.data);
            setError("");
        } catch (err) {
            console.error("Error fetching pending students:", err);
            setError("Failed to load pending applications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && user) fetchPendingStudents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, user]);

    const handleApprove = async (id, name) => {
        if (window.confirm(`Are you sure you want to approve ${name}? They will be able to log in after this.`)) {
            try {
                await axios.put(`http://127.0.0.1:5000/api/student/approve/${id}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Student approved successfully! They can now log in.");
                setPendingStudents(pendingStudents.filter(s => s._id !== id));
                setSelectedStudent(null);
            } catch (err) {
                alert("Failed to approve student.");
            }
        }
    };

    const handleReject = async (id, name) => {
        if (window.confirm(`Are you sure you want to REJECT and DELETE the application for ${name}? This cannot be undone.`)) {
            try {
                await axios.delete(`http://127.0.0.1:5000/api/student/reject/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Application rejected and deleted.");
                setPendingStudents(pendingStudents.filter(s => s._id !== id));
                setSelectedStudent(null);
            } catch (err) {
                alert("Failed to reject student.");
            }
        }
    };

    // Number formatter: converts 1 to "1st", 2 to "2nd" etc.
    const getOrdinal = (n) => {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    return (
        <DashboardLayout title="Pending Approvals" role="hod">
            <div className="card" style={{ borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden', background: 'white' }}>
                <div className="card-header" style={{ background: '#f8fafc', padding: '20px', borderBottom: '1px solid #e2e8f0' }}>
                    <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <User size={22} color="#0284c7" /> Registration Approvals Queue
                    </h4>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Review and approve new student registrations for your department.</p>
                </div>

                <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Checking for new applications...</p>
                    ) : error ? (
                        <p style={{ textAlign: 'center', padding: '40px', color: '#ef4444', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '5px' }}>
                            <AlertCircle size={18}/> {error}
                        </p>
                    ) : pendingStudents.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                            <CheckCircle size={50} color="#10b981" style={{ marginBottom: '15px' }} />
                            <p style={{ fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', margin: '0 0 5px 0' }}>All Caught Up!</p>
                            <p style={{ margin: 0, fontSize: '0.9rem' }}>There are no pending registrations for your department.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '15px' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                                    <th style={{ padding: '15px', width: '70px' }}>Sl No.</th>
                                    <th style={{ padding: '15px' }}>ID (Reg/Roll)</th>
                                    <th style={{ padding: '15px' }}>Student Name</th>
                                    <th style={{ padding: '15px' }}>Batch & Sem</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Review</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingStudents.map((student, idx) => (
                                    <tr key={student._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor='#f8fafc'} onMouseLeave={e => e.currentTarget.style.backgroundColor='transparent'}>
                                        <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{idx + 1}</td>
                                        <td style={{ padding: '15px', color: '#475569' }}>
                                            <div style={{ fontWeight: '700' }}>{student.regNo !== "N/A" ? student.regNo : student.rollNo}</div>
                                            {student.regNo === "N/A" && <div style={{ fontSize: '0.7rem', color: '#ef4444' }}>Reg No Pending</div>}
                                        </td>
                                        <td style={{ padding: '15px', fontWeight: '700', color: '#1e293b' }}>{student.name}</td>
                                        <td style={{ padding: '15px', color: '#475569' }}>
                                            <span style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600', marginRight: '5px' }}>{student.session}</span>
                                            <span style={{ fontWeight: '600' }}>Sem {student.semester}</span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            <button onClick={() => setSelectedStudent(student)} style={{ background: '#0284c7', border: 'none', color: 'white', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', transition: '0.2s', boxShadow: '0 2px 4px rgba(2, 132, 199, 0.2)' }} onMouseEnter={e => e.currentTarget.style.background='#0369a1'} onMouseLeave={e => e.currentTarget.style.background='#0284c7'}>
                                                <Eye size={16} /> View Form
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* ========================================================= */}
            {/* MEGA PROFESSIONAL STUDENT APPROVAL MODAL */}
            {/* ========================================================= */}
            {selectedStudent && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: '#f8fafc', width: '95%', maxWidth: '750px', maxHeight: '90vh', borderRadius: '16px', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        
                        {/* Modal Header */}
                        <div style={{ background: 'white', padding: '25px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                <div style={{ width: '65px', height: '65px', borderRadius: '50%', background: '#e0f2fe', color: '#0284c7', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '2rem', fontWeight: '800', border: '2px solid #bae6fd' }}>
                                    {selectedStudent.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '1.5rem', fontWeight: '800' }}>{selectedStudent.name}</h3>
                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <span style={{ background: '#fef3c7', color: '#d97706', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800', border: '1px solid #fde68a', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                            <Clock size={12}/> PENDING HOD APPROVAL
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setSelectedStudent(null)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', padding: '8px', borderRadius: '50%', display: 'flex', transition: '0.2s' }} onMouseEnter={e => {e.currentTarget.style.background='#fee2e2'; e.currentTarget.style.color='#ef4444';}} onMouseLeave={e => {e.currentTarget.style.background='#f1f5f9'; e.currentTarget.style.color='#64748b';}}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body / Information Grid */}
                        <div style={{ padding: '25px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            
                            {/* Academic Details Section */}
                            <div style={{ background: 'white', borderRadius: '10px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                    <GraduationCap size={18} color="#0284c7" /> Academic Credentials
                                </h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                    <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}><Hash size={12} style={{display:'inline', marginBottom:'-2px'}}/> Roll Number</p><p style={{ margin:'2px 0 0 0', color:'#0f172a', fontWeight:'700', fontSize:'1.05rem' }}>{selectedStudent.rollNo}</p></div>
                                    <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}>Registration Number</p><p style={{ margin:'2px 0 0 0', color: selectedStudent.regNo === 'N/A' ? '#ef4444' : '#0f172a', fontWeight:'700', fontSize:'1.05rem' }}>{selectedStudent.regNo}</p></div>
                                    <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}>Branch / Dept</p><p style={{ margin:'2px 0 0 0', color:'#0284c7', fontWeight:'700', fontSize:'1.05rem' }}>{selectedStudent.branch}</p></div>
                                    <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}>Current Semester</p><p style={{ margin:'2px 0 0 0', color:'#0f172a', fontWeight:'700', fontSize:'1.05rem' }}>{getOrdinal(selectedStudent.semester)} Semester</p></div>
                                    <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}>Academic Session</p><p style={{ margin:'2px 0 0 0', color:'#0f172a', fontWeight:'700', fontSize:'1.05rem' }}>{selectedStudent.session}</p></div>
                                </div>
                            </div>

                            {/* Two Column Grid for Personal and Contact */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                                
                                {/* Personal Info */}
                                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                    <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                        <User size={18} color="#0ea5e9" /> Personal Details
                                    </h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                        <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}><Calendar size={12} style={{display:'inline', marginBottom:'-2px'}}/> Date of Birth</p><p style={{ margin:'2px 0 0 0', color:'#334155', fontWeight:'600' }}>{selectedStudent.dob}</p></div>
                                        <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}>Gender</p><p style={{ margin:'2px 0 0 0', color:'#334155', fontWeight:'600' }}>{selectedStudent.gender}</p></div>
                                    </div>
                                </div>

                                {/* Contact & Accommodation */}
                                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                    <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                        <MapPin size={18} color="#8b5cf6" /> Contact & Stay
                                    </h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                        <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}><Mail size={12} style={{display:'inline', marginBottom:'-2px'}}/> Email ID</p><p style={{ margin:'2px 0 0 0', color:'#334155', fontWeight:'600' }}>{selectedStudent.email}</p></div>
                                        <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}><Phone size={12} style={{display:'inline', marginBottom:'-2px'}}/> Mobile Number</p><p style={{ margin:'2px 0 0 0', color:'#334155', fontWeight:'600' }}>+91 {selectedStudent.mobile}</p></div>
                                        <div><p style={{ margin:0, fontSize:'0.75rem', color:'#64748b', fontWeight:'600' }}>Accommodation</p><p style={{ margin:'2px 0 0 0', color:'#334155', fontWeight:'600' }}>{selectedStudent.accommodation}</p></div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Modal Footer / Actions */}
                        <div style={{ padding: '20px 25px', background: 'white', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '15px' }}>
                            <button onClick={() => handleApprove(selectedStudent._id, selectedStudent.name)} style={{ flex: 2, background: '#10b981', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.25)', transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.background='#059669'} onMouseLeave={e => e.currentTarget.style.background='#10b981'}>
                                <CheckCircle size={20} /> Approve Student
                            </button>
                            <button onClick={() => handleReject(selectedStudent._id, selectedStudent.name)} style={{ flex: 1, background: 'white', color: '#ef4444', border: '2px solid #fecaca', padding: '14px', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s' }} onMouseEnter={e => {e.currentTarget.style.background='#fef2f2'; e.currentTarget.style.borderColor='#ef4444';}} onMouseLeave={e => {e.currentTarget.style.background='white'; e.currentTarget.style.borderColor='#fecaca';}}>
                                <XCircle size={20} /> Reject
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default HodApprovals;
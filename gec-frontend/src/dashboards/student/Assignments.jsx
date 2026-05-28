import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { UploadCloud, CheckCircle, Clock, User, FileText, AlertCircle, Download } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Assignments = () => {
    const { token } = useAuth();
    
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadingId, setUploadingId] = useState(null);
    const [selectedFiles, setSelectedFiles] = useState({});

    // Fetch assignments for the logged-in student
    const fetchAssignments = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/assignments/student/my-assignments", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAssignments(res.data);
        } catch (err) {
            console.error("Failed to fetch assignments", err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchAssignments();
    }, [fetchAssignments]);

    // Handle file selection for a specific assignment
    const handleFileChange = (e, assignId) => {
        setSelectedFiles({
            ...selectedFiles,
            [assignId]: e.target.files[0]
        });
    };

    // Submit the assignment to the backend
    const handleSubmit = async (assignId) => {
        const file = selectedFiles[assignId];
        if (!file) {
            alert("Please select a file first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        setUploadingId(assignId);
        try {
            await axios.post(`http://127.0.0.1:5000/api/assignments/student/submit/${assignId}`, formData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data" 
                }
            });
            alert("Assignment submitted successfully!");
            fetchAssignments();
        } catch (err) {
            console.error(err);
            alert("Failed to submit assignment. Please try again.");
        } finally {
            setUploadingId(null);
        }
    };

    // Determine the exact status and styling based on deadlines and submissions
    const getAssignmentState = (assign) => {
        const now = new Date();
        const deadline = new Date(assign.deadline);
        const isPastDeadline = now > deadline;
        
        let status = "Pending";
        if (assign.submission) {
            status = assign.submission.status;
        } else if (isPastDeadline) {
            status = "Overdue";
        }

        switch(status) {
            case "Pending": return { status, bg: "#fffbeb", border: "#f59e0b", text: "#b45309", btnBg: "#f59e0b", btnText: "white", canUpload: true };
            case "Overdue": return { status, bg: "#fef2f2", border: "#ef4444", text: "#dc2626", btnBg: "#e2e8f0", btnText: "#94a3b8", canUpload: false };
            case "Submitted": return { status, bg: "#f0f9ff", border: "#0ea5e9", text: "#0369a1", btnBg: "#e0f2fe", btnText: "#0284c7", canUpload: false };
            case "Graded": return { status, bg: "#f0fdf4", border: "#16a34a", text: "#15803d", btnBg: "#dcfce7", btnText: "#16a34a", canUpload: false };
            case "Rejected": return { status, bg: "#fef2f2", border: "#ef4444", text: "#dc2626", btnBg: "#ef4444", btnText: "white", canUpload: true };
            default: return { status, bg: "#f8fafc", border: "#cbd5e1", text: "#475569", btnBg: "#e2e8f0", btnText: "#475569", canUpload: false };
        }
    };

    return (
        <DashboardLayout title="My Assignments" role="student">
            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                
                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={20} color="#0284c7" /> Course Assignments
                    </h4>
                </div>

                {loading ? (
                    <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>Loading your assignments...</p>
                ) : assignments.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '10px', color: '#64748b' }}>
                        <CheckCircle size={40} color="#cbd5e1" style={{ marginBottom: '10px' }} />
                        <p style={{ margin: 0, fontWeight: 'bold' }}>You have no assignments right now.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                        {assignments.map((assign) => {
                            const state = getAssignmentState(assign);

                            return (
                                <div key={assign._id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px', background: state.bg, borderTop: `4px solid ${state.border}`, position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b', fontWeight: '700', lineHeight: '1.3' }}>{assign.subjectName}</h3>
                                            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: state.text, background: 'rgba(255,255,255,0.7)', padding: '4px 10px', borderRadius: '12px', border: `1px solid ${state.border}` }}>
                                                {state.status}
                                            </span>
                                        </div>
                                        <p style={{ margin: '0 0 15px 0', color: '#475569', fontSize: '0.9rem', fontWeight: '500' }}>
                                            {assign.title}
                                        </p>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b', fontWeight: '500' }}>
                                            <User size={16} color="#94a3b8" /> Faculty: <strong style={{color: '#475569'}}>{assign.facultyName}</strong>
                                        </div>
                                        
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: state.status === "Overdue" ? '#dc2626' : '#64748b', fontWeight: '700' }}>
                                            <Clock size={16} color={state.status === "Overdue" ? '#dc2626' : '#94a3b8'} /> 
                                            Deadline: {new Date(assign.deadline).toLocaleString()}
                                        </div>
                                        
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#0284c7', fontWeight: '600' }}>
                                            <CheckCircle size={16} color="#0284c7" /> Total Marks: {assign.maxMarks}
                                        </div>
                                        
                                        {/* Download Reference File if provided by Faculty */}
                                        {assign.fileUrl && (
                                            <a href={`http://127.0.0.1:5000${assign.fileUrl}`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#0369a1', fontWeight: '700', background: '#e0f2fe', padding: '6px 10px', borderRadius: '6px', textDecoration: 'none', width: 'fit-content', marginTop: '5px' }}>
                                                <Download size={14} /> Download Question / Material
                                            </a>
                                        )}

                                        {/* Show remarks if graded or rejected */}
                                        {assign.submission && assign.submission.feedback && (
                                            <div style={{ background: 'rgba(255,255,255,0.7)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', color: '#475569', fontStyle: 'italic', marginTop: '5px', border: `1px dashed ${state.border}` }}>
                                                <strong>Faculty Remark:</strong> "{assign.submission.feedback}"
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div>
                                        {state.canUpload ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                <input 
                                                    type="file" 
                                                    onChange={(e) => handleFileChange(e, assign._id)}
                                                    style={{ fontSize: '0.8rem', padding: '5px', background: 'white', borderRadius: '6px', border: `1px solid ${state.border}` }}
                                                />
                                                <button 
                                                    onClick={() => handleSubmit(assign._id)}
                                                    disabled={uploadingId === assign._id || !selectedFiles[assign._id]}
                                                    style={{ width: '100%', padding: '10px', background: state.btnBg, color: state.btnText, border: 'none', borderRadius: '8px', fontWeight: '600', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', cursor: (!selectedFiles[assign._id] || uploadingId === assign._id) ? 'not-allowed' : 'pointer', opacity: (!selectedFiles[assign._id] || uploadingId === assign._id) ? 0.7 : 1 }}
                                                >
                                                    <UploadCloud size={18} /> 
                                                    {uploadingId === assign._id ? "Uploading..." : "Upload & Submit"}
                                                </button>
                                            </div>
                                        ) : state.status === "Overdue" ? (
                                            <button disabled style={{ width: '100%', padding: '10px', background: state.btnBg, color: state.btnText, border: 'none', borderRadius: '8px', fontWeight: '600', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', cursor: 'not-allowed' }}>
                                                <AlertCircle size={18} /> Deadline Passed
                                            </button>
                                        ) : state.status === "Graded" ? (
                                            <button disabled style={{ width: '100%', padding: '10px', background: state.btnBg, color: state.btnText, border: `1px solid #bbf7d0`, borderRadius: '8px', fontWeight: '700', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', cursor: 'default' }}>
                                                <CheckCircle size={18} /> Score: {assign.submission.marks} / {assign.maxMarks}
                                            </button>
                                        ) : state.status === "Submitted" ? (
                                            <button disabled style={{ width: '100%', padding: '10px', background: state.btnBg, color: state.btnText, border: 'none', borderRadius: '8px', fontWeight: '600', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', cursor: 'not-allowed' }}>
                                                <Clock size={18} /> Under Review
                                            </button>
                                        ) : null}
                                    </div>
                                    
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default Assignments;
import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    PlusCircle, BookOpen, List, FileText, CheckCircle, XCircle, 
    Clock, UploadCloud, Users, ArrowLeft, CheckSquare 
} from "lucide-react";

const FacultyAssignments = () => {
    const { token } = useAuth();
    
    // UI State
    const [activeTab, setActiveTab] = useState('list'); 
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

    // Data State
    const [assignedClasses, setAssignedClasses] = useState([]);
    const [myAssignments, setMyAssignments] = useState([]);
    const [activeAssignmentForReview, setActiveAssignmentForReview] = useState(null);
    const [submissions, setSubmissions] = useState([]);

    // Form State 
    const [newAssignment, setNewAssignment] = useState({
        classId: "", title: "", description: "", deadline: "", maxMarks: 5, file: null
    });
    const [gradingData, setGradingData] = useState({ marks: "", feedback: "" });

    // Fetch classes assigned to the faculty on page load
    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const res = await axios.get("http://127.0.0.1:5000/api/academic/my-attendance-classes", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAssignedClasses(res.data);
            } catch (err) { console.error("Failed to load classes"); }
        };
        if (token) fetchClasses();
    }, [token]);

    // Fetch assignments created by the faculty
    const fetchMyAssignments = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/assignments/my-created", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMyAssignments(res.data);
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to load assignments." });
        } finally { setLoading(false); }
    };

    // Load assignments when the 'list' tab is active
    useEffect(() => {
        if (activeTab === 'list') fetchMyAssignments();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);

    // Submit new assignment to the backend
    const handleCreateAssignment = async (e) => {
        e.preventDefault();
        setLoading(true); setStatusMessage({ type: "", text: "" });

        const formData = new FormData();
        formData.append('classData', newAssignment.classId);
        formData.append('title', newAssignment.title);
        formData.append('description', newAssignment.description);
        formData.append('deadline', newAssignment.deadline); // Will automatically include 11:59 PM
        formData.append('maxMarks', newAssignment.maxMarks);
        if (newAssignment.file) formData.append('file', newAssignment.file);

        try {
            await axios.post("http://127.0.0.1:5000/api/assignments/create", formData, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });
            setStatusMessage({ type: "success", text: "Assignment created successfully!" });
            setNewAssignment({ classId: "", title: "", description: "", deadline: "", maxMarks: 5, file: null });
            
            // Go back to list tab after 1.5 seconds
            setTimeout(() => { setActiveTab('list'); setStatusMessage({type:"", text:""}); }, 1500);
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to create assignment." });
        } finally { setLoading(false); }
    };

    // Open review panel for a specific assignment
    const handleOpenReview = async (assignment) => {
        setActiveAssignmentForReview(assignment);
        setActiveTab('review');
        setLoading(true);
        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/assignments/${assignment._id}/submissions`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSubmissions(res.data);
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to load submissions." });
        } finally { setLoading(false); }
    };

    // Submit marks or reject a student's submission
    const handleGradeSubmission = async (submissionId, action) => {
        if (action === 'Grade' && (!gradingData.marks || gradingData.marks > activeAssignmentForReview.maxMarks || gradingData.marks < 0)) {
            alert(`Please enter valid marks (0 - ${activeAssignmentForReview.maxMarks})`); return;
        }
        try {
            await axios.put(`http://127.0.0.1:5000/api/assignments/grade/${submissionId}`, {
                action: action, 
                marks: action === 'Grade' ? gradingData.marks : 0, 
                feedback: gradingData.feedback
            }, { headers: { Authorization: `Bearer ${token}` } });
            
            alert(`Submission ${action.toLowerCase()} successfully!`);
            setGradingData({ marks: "", feedback: "" });
            
            // Reload the submissions list to show updated status
            handleOpenReview(activeAssignmentForReview); 
        } catch (err) {
            alert("Failed to update status.");
        }
    };

    return (
        <DashboardLayout title="Assignment Portal" role="faculty">
            <style>{`
                .tab-container { display: inline-flex; background: #f1f5f9; padding: 5px; border-radius: 10px; margin-bottom: 20px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.05); }
                .tab-btn { padding: 12px 24px; font-weight: 700; cursor: pointer; border: none; background: transparent; color: #64748b; border-radius: 8px; transition: all 0.3s ease; display: flex; align-items: center; gap: 8px; font-size: 0.95rem; }
                .tab-btn:hover:not(.active) { color: #0f172a; }
                .tab-btn.active { background: white; color: #0284c7; box-shadow: 0 2px 6px rgba(0,0,0,0.1); }
                
                .form-control { width: 100%; padding: 12px 15px; border-radius: 8px; border: 1px solid #cbd5e1; outline: none; font-family: inherit; margin-top: 6px; font-size: 0.95rem; transition: border-color 0.2s; }
                .form-control:focus { border-color: #0284c7; box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.1); }
            `}</style>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                
                {/* Tab Controls */}
                {activeTab !== 'review' && (
                    <div className="tab-container">
                        <button className={`tab-btn ${activeTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTab('list')}>
                            <List size={18} /> Assigned Homeworks
                        </button>
                        <button className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`} onClick={() => setActiveTab('create')}>
                            <PlusCircle size={18} /> Create New Assignment
                        </button>
                    </div>
                )}

                {/* Notifications */}
                {statusMessage.text && (
                    <div style={{ padding: '15px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600', background: statusMessage.type === 'error' ? '#fef2f2' : '#f0fdf4', color: statusMessage.type === 'error' ? '#dc2626' : '#16a34a', border: `1px solid currentColor`, marginBottom: '10px' }}>
                        {statusMessage.type === 'error' ? <XCircle size={20} /> : <CheckCircle size={20} />}
                        {statusMessage.text}
                    </div>
                )}

                {/* LIST VIEW: Show all created assignments */}
                {activeTab === 'list' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                        {loading ? <p style={{ color: '#64748b', fontWeight: 'bold' }}>Loading assignments...</p> : myAssignments.length === 0 ? <p style={{ color: '#64748b' }}>No assignments created yet.</p> : (
                            myAssignments.map(item => (
                                <div key={item._id} style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.15rem' }}>{item.title}</h4>
                                        <span style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '800' }}>{item.maxMarks} Marks</span>
                                    </div>
                                    <p style={{ margin: '0 0 15px 0', color: '#475569', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}>
                                        <BookOpen size={16} color="#0284c7"/> {item.subjectName} ({item.branch} - Sem {item.semester})
                                    </p>
                                    <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px' }}>
                                        <Clock size={16} /> Deadline: {new Date(item.deadline).toLocaleString()}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
                                        <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '6px', background: '#e0f2fe', padding: '6px 12px', borderRadius: '20px' }}>
                                            <Users size={16}/> {item.submissionCount} Submissions
                                        </span>
                                        <button onClick={() => handleOpenReview(item)} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem', boxShadow: '0 2px 4px rgba(2,132,199,0.2)' }}>
                                            Review
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* CREATE VIEW: Add new assignment form */}
                {activeTab === 'create' && (
                    <div className="card" style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ margin: '0 0 25px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.4rem' }}>
                            <PlusCircle color="#0284c7" size={24} /> Setup New Assignment
                        </h3>
                        <form onSubmit={handleCreateAssignment} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={{ fontWeight: '800', color: '#334155', fontSize: '0.9rem' }}>Select Target Class & Subject *</label>
                                <select className="form-control" required value={newAssignment.classId} onChange={e => setNewAssignment({...newAssignment, classId: e.target.value})}>
                                    <option value="">-- Choose Class --</option>
                                    {assignedClasses.map(ac => <option key={ac.id} value={ac.id}>{ac.label}</option>)}
                                </select>
                            </div>

                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={{ fontWeight: '800', color: '#334155', fontSize: '0.9rem' }}>Assignment Title *</label>
                                <input type="text" className="form-control" placeholder="e.g., ER Diagram Case Study" required value={newAssignment.title} onChange={e => setNewAssignment({...newAssignment, title: e.target.value})} />
                            </div>

                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={{ fontWeight: '800', color: '#334155', fontSize: '0.9rem' }}>Instructions / Description *</label>
                                <textarea className="form-control" rows="4" placeholder="Write detailed instructions here..." required value={newAssignment.description} onChange={e => setNewAssignment({...newAssignment, description: e.target.value})}></textarea>
                            </div>

                            <div>
                                <label style={{ fontWeight: '800', color: '#334155', fontSize: '0.9rem' }}>Deadline Date *</label>
                                {/* Changed from datetime-local to date to force 11:59 PM automatically */}
                                <input 
                                    type="date" 
                                    className="form-control" 
                                    required 
                                    value={newAssignment.deadline ? newAssignment.deadline.split('T')[0] : ""} 
                                    onChange={e => {
                                        const dateVal = e.target.value;
                                        // Auto set time to 11:59 PM (23:59:59)
                                        setNewAssignment({
                                            ...newAssignment, 
                                            deadline: dateVal ? `${dateVal}T23:59:59` : ""
                                        });
                                    }} 
                                />
                                <small style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>
                                    Time will automatically be set to 11:59 PM
                                </small>
                            </div>

                            <div>
                                <label style={{ fontWeight: '800', color: '#334155', fontSize: '0.9rem' }}>Maximum Marks *</label>
                                <input type="number" min="1" className="form-control" required value={newAssignment.maxMarks} onChange={e => setNewAssignment({...newAssignment, maxMarks: e.target.value})} />
                            </div>

                            <div style={{ gridColumn: '1 / -1', background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '2px dashed #cbd5e1', textAlign: 'center', marginTop: '10px' }}>
                                <label style={{ fontWeight: '800', color: '#0284c7', fontSize: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                    <UploadCloud size={32} /> Attach Reference PDF (Optional)
                                    <input type="file" style={{ marginTop: '10px' }} onChange={e => setNewAssignment({...newAssignment, file: e.target.files[0]})} />
                                </label>
                            </div>

                            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '15px' }}>
                                <button type="submit" disabled={loading} style={{ background: '#0284c7', color: 'white', padding: '14px 40px', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '1.05rem', cursor: 'pointer', boxShadow: '0 4px 6px rgba(2, 132, 199, 0.3)' }}>
                                    {loading ? 'Publishing...' : 'Publish Assignment'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* REVIEW VIEW: Grade student submissions */}
                {activeTab === 'review' && activeAssignmentForReview && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <button onClick={() => setActiveTab('list')} style={{ background: '#f1f5f9', border: 'none', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '800', color: '#475569' }}>
                                <ArrowLeft size={18}/> Back
                            </button>
                            <div>
                                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.3rem' }}>Reviewing: {activeAssignmentForReview.title}</h3>
                                <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>Deadline was: {new Date(activeAssignmentForReview.deadline).toLocaleString()}</p>
                            </div>
                            <span style={{ marginLeft: 'auto', background: '#0f172a', color: 'white', padding: '8px 16px', borderRadius: '8px', fontSize: '1rem', fontWeight: '800' }}>
                                Max Marks: {activeAssignmentForReview.maxMarks}
                            </span>
                        </div>

                        <div className="card" style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                        <th style={{ padding: '18px 20px', color: '#475569', fontWeight: '800' }}>Student Details</th>
                                        <th style={{ padding: '18px 20px', color: '#475569', fontWeight: '800' }}>Submitted File</th>
                                        <th style={{ padding: '18px 20px', color: '#475569', fontWeight: '800' }}>Status</th>
                                        <th style={{ padding: '18px 20px', color: '#475569', fontWeight: '800', width: '350px' }}>Grading & Feedback</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {submissions.length === 0 ? (
                                        <tr><td colSpan="4" style={{ padding: '30px', textAlign: 'center', color: '#64748b', fontWeight: 'bold' }}>No submissions yet.</td></tr>
                                    ) : submissions.map(sub => (
                                        <tr key={sub._id} style={{ borderBottom: '1px solid #f1f5f9', background: sub.status === 'Rejected' ? '#fef2f2' : 'white' }}>
                                            <td style={{ padding: '20px' }}>
                                                <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '1.05rem' }}>{sub.studentName}</div>
                                                <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>{sub.regNo}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12}/> {new Date(sub.submittedAt).toLocaleString()}</div>
                                            </td>
                                            
                                            <td style={{ padding: '20px' }}>
                                                <a href={sub.fileUrl ? `http://127.0.0.1:5000${sub.fileUrl}` : '#'} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#0284c7', textDecoration: 'none', fontWeight: '700', background: '#e0f2fe', padding: '8px 16px', borderRadius: '8px' }}>
                                                    <FileText size={18}/> View Document
                                                </a>
                                            </td>
                                            
                                            <td style={{ padding: '20px' }}>
                                                {sub.status === 'Submitted' && <span style={{ background: '#fffbeb', color: '#d97706', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '800' }}>Pending Review</span>}
                                                {sub.status === 'Graded' && <span style={{ background: '#ecfdf5', color: '#059669', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '800' }}>Scored: {sub.marks}/{activeAssignmentForReview.maxMarks}</span>}
                                                {sub.status === 'Rejected' && <span style={{ background: '#fef2f2', color: '#dc2626', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '800' }}>Rejected (Resubmit)</span>}
                                            </td>
                                            
                                            <td style={{ padding: '20px' }}>
                                                {sub.status === 'Submitted' ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                            <input type="number" placeholder="Marks" max={activeAssignmentForReview.maxMarks} className="form-control" style={{ margin: 0, width: '100px' }} onChange={e => setGradingData({...gradingData, marks: e.target.value})} />
                                                            <span style={{ fontWeight: 'bold', color: '#64748b' }}>/ {activeAssignmentForReview.maxMarks}</span>
                                                        </div>
                                                        <input type="text" placeholder="Remarks/Feedback (Optional)" className="form-control" style={{ margin: 0 }} onChange={e => setGradingData({...gradingData, feedback: e.target.value})} />
                                                        <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                                                            <button onClick={() => handleGradeSubmission(sub._id, 'Grade')} style={{ flex: 1, background: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: '800', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}><CheckSquare size={16}/> Submit Grade</button>
                                                            <button onClick={() => handleGradeSubmission(sub._id, 'Reject')} style={{ flex: 1, background: 'white', color: '#ef4444', border: '2px solid #fca5a5', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: '800', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}><XCircle size={16}/> Reject</button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', fontStyle: 'italic', background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                                                        {sub.feedback ? `Remark: "${sub.feedback}"` : "No remarks provided."}
                                                    </p>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default FacultyAssignments;
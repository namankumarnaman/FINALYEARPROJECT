import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Send, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const FacultyLeave = () => {
    const { token, user } = useAuth();

    // Form States
    const [formData, setFormData] = useState({
        leaveType: "Casual Leave (CL)",
        fromDate: "",
        toDate: "",
        reason: ""
    });
    
    // Status States
    const [leaveHistory, setLeaveHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // 🌟 FIX: Wrapped fetchMyLeaves in useCallback
    const fetchMyLeaves = useCallback(async () => {
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/leave/my-leaves", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLeaveHistory(res.data);
        } catch (err) {
            console.error("Error fetching leaves", err);
        } finally {
            setLoading(false);
        }
    }, [token]); // token added as a dependency here

    // 🌟 FIX: Added fetchMyLeaves to the dependency array
    useEffect(() => {
        if (token) fetchMyLeaves();
    }, [token, fetchMyLeaves]);

    // Handle Input Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Submit Leave Application
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (new Date(formData.fromDate) > new Date(formData.toDate)) {
            return setMessage({ type: "error", text: "From Date cannot be later than To Date." });
        }

        setSubmitting(true);
        setMessage({ type: "", text: "" });

        try {
            await axios.post("http://127.0.0.1:5000/api/leave/apply", {
                department: user?.department, 
                ...formData
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessage({ type: "success", text: "Leave application submitted to HOD successfully!" });
            
            // Reset form
            setFormData({ leaveType: "Casual Leave (CL)", fromDate: "", toDate: "", reason: "" });
            
            // Refresh history
            fetchMyLeaves();
            
            // Hide message after 4 seconds
            setTimeout(() => setMessage({ type: "", text: "" }), 4000);
        } catch (err) {
            setMessage({ type: "error", text: "Failed to submit leave application. Please try again." });
        } finally {
            setSubmitting(false);
        }
    };

    // Helper for Status Colors and Icons
    const getStatusStyle = (status) => {
        switch (status) {
            case 'Approved':
                return { border: '#16a34a', bg: '#f0fdf4', text: '#16a34a', icon: <CheckCircle size={14}/> };
            case 'Rejected':
                return { border: '#dc2626', bg: '#fef2f2', text: '#dc2626', icon: <XCircle size={14}/> };
            default: // Pending
                return { border: '#f59e0b', bg: '#fffbeb', text: '#d97706', icon: <Clock size={14}/> };
        }
    };

    return (
        <DashboardLayout title="Leave Management" role="faculty">
            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                
                {/* 🌟 LEFT COL: APPLY LEAVE FORM */}
                <div className="left-col">
                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div className="card-header" style={{ marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                            <h4 style={{ margin: 0, color: '#0f172a' }}>Apply for Leave</h4>
                        </div>
                        
                        {message.text && (
                            <div style={{ padding: '10px 15px', borderRadius: '6px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 'bold', background: message.type === 'error' ? '#fef2f2' : '#f0fdf4', color: message.type === 'error' ? '#dc2626' : '#16a34a', border: `1px solid currentColor` }}>
                                {message.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>
                                    Leave Type <span style={{ color: '#ef4444' }}>*</span>
                                </label>
                                <select name="leaveType" value={formData.leaveType} onChange={handleChange} className="standard-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                                    <option value="Casual Leave (CL)">Casual Leave (CL)</option>
                                    <option value="Medical Leave (ML)">Medical Leave (ML)</option>
                                    <option value="Earned Leave (EL)">Earned Leave (EL)</option>
                                </select>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>
                                        From Date <span style={{ color: '#ef4444' }}>*</span>
                                    </label>
                                    <input type="date" name="fromDate" value={formData.fromDate} onChange={handleChange} className="standard-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>
                                        To Date <span style={{ color: '#ef4444' }}>*</span>
                                    </label>
                                    <input type="date" name="toDate" value={formData.toDate} onChange={handleChange} className="standard-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                                </div>
                            </div>
                            
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>
                                    Reason <span style={{ color: '#ef4444' }}>*</span>
                                </label>
                                <textarea name="reason" value={formData.reason} onChange={handleChange} className="standard-input" rows="3" placeholder="Brief reason for leave..." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'none' }} required></textarea>
                            </div>
                            
                            <button type="submit" disabled={submitting} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: submitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '10px', transition: '0.2s' }}>
                                <Send size={18} /> {submitting ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* RIGHT COL: LEAVE HISTORY */}
                <div className="right-col">
                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div className="card-header" style={{ marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                            <h4 style={{ margin: 0, color: '#0f172a' }}>My Leave History</h4>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto', paddingRight: '5px' }}>
                            {loading ? (
                                <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>Loading history...</p>
                            ) : leaveHistory.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '30px 10px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>You haven't applied for any leaves yet.</p>
                                </div>
                            ) : (
                                leaveHistory.map((leave) => {
                                    const style = getStatusStyle(leave.status);
                                    // Calculate days
                                    const diffTime = Math.abs(new Date(leave.toDate) - new Date(leave.fromDate));
                                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

                                    return (
                                        <div key={leave._id} style={{ padding: '15px', border: '1px solid #e2e8f0', borderRadius: '8px', borderLeft: `4px solid ${style.border}`, background: style.bg, transition: '0.2s' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'flex-start' }}>
                                                <strong style={{ color: '#0f172a', fontSize: '0.95rem' }}>{leave.leaveType} ({diffDays} Day{diffDays > 1 ? 's' : ''})</strong>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: style.text, display: 'flex', alignItems: 'center', gap: '4px', background: 'white', padding: '2px 8px', borderRadius: '12px', border: `1px solid ${style.border}` }}>
                                                    {style.icon} {leave.status}
                                                </span>
                                            </div>
                                            
                                            <div style={{ color: '#475569', fontSize: '0.8rem', marginBottom: '8px', fontWeight: '600' }}>
                                                📅 {new Date(leave.fromDate).toLocaleDateString()} to {new Date(leave.toDate).toLocaleDateString()}
                                            </div>
                                            
                                            <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic' }}>"{leave.reason}"</p>

                                            {/* Show HOD Remarks if Approved or Rejected */}
                                            {leave.hodRemarks && leave.status !== 'Pending' && (
                                                <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1', fontSize: '0.8rem' }}>
                                                    <span style={{ fontWeight: 'bold', color: '#334155' }}>HOD Remark: </span>
                                                    <span style={{ color: '#64748b' }}>{leave.hodRemarks}</span>
                                                    
                                                    {leave.actionType === 'Substitute' && (
                                                        <div style={{ marginTop: '4px', color: '#0284c7', fontWeight: 'bold' }}>
                                                            Assigned a Substitute Faculty.
                                                        </div>
                                                    )}
                                                    {leave.actionType === 'CancelClasses' && (
                                                        <div style={{ marginTop: '4px', color: '#dc2626', fontWeight: 'bold' }}>
                                                            Notice issued for Class Cancellation.
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default FacultyLeave;
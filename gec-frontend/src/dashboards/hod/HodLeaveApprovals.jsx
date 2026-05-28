import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { CalendarX, CheckCircle, XCircle, UserPlus, Megaphone, X, Clock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodLeaveApprovals = () => {
    const { token, user } = useAuth();
    
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Modal States
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [actionType, setActionType] = useState("Substitute");
    const [substituteId, setSubstituteId] = useState("");
    const [remarks, setRemarks] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    const hodDept = user?.department === 'CECA' ? 'CECA' : user?.department || 'CE';

    const fetchData = async () => {
        try {
            // Fetch Leaves
            const leaveRes = await axios.get(`http://127.0.0.1:5000/api/leave/department/${hodDept}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLeaveRequests(leaveRes.data);

            // Fetch Staff for Substitutes
            const staffRes = await axios.get("http://127.0.0.1:5000/api/staff/all", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const deptStaff = staffRes.data.filter(s => 
                (s.role === 'faculty' || s.role === 'technical_assistant') && 
                (s.department === hodDept || s.secondaryDepartment === hodDept)
            );
            setFaculties(deptStaff);
        } catch (err) {
            console.error("Failed to fetch data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, hodDept]);

    const handleApprove = async () => {
        if (actionType === 'Substitute' && !substituteId) return alert("Please select a substitute faculty.");
        
        setIsProcessing(true);
        try {
            await axios.put(`http://127.0.0.1:5000/api/leave/approve/${selectedRequest._id}`, {
                actionType,
                substituteFacultyId: substituteId,
                hodRemarks: remarks
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Leave Approved Successfully!");
            setSelectedRequest(null);
            fetchData();
        } catch (err) {
            alert("Error approving leave.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!remarks) return alert("Please provide a remark for rejection.");
        
        setIsProcessing(true);
        try {
            await axios.put(`http://127.0.0.1:5000/api/leave/reject/${selectedRequest._id}`, {
                hodRemarks: remarks
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Leave Rejected.");
            setSelectedRequest(null);
            fetchData();
        } catch (err) {
            alert("Error rejecting leave.");
        } finally {
            setIsProcessing(false);
        }
    };

    const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    return (
        <DashboardLayout title="Faculty Leave Approvals" role="hod">
            
            <div className="card" style={{ borderTop: '4px solid var(--primary)', minHeight: '500px' }}>
                <div className="card-header">
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CalendarX size={20} color="var(--primary)"/> Leave Requests Queue</h4>
                </div>
                
                <div style={{ overflowX: 'auto', padding: '10px' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>Loading requests...</p>
                    ) : leaveRequests.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            <CheckCircle size={40} style={{ opacity: 0.2, marginBottom: '10px' }} />
                            <p>No leave requests pending.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8fafc', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ padding: '15px' }}>Faculty Name</th>
                                    <th style={{ padding: '15px' }}>Leave Duration</th>
                                    <th style={{ padding: '15px' }}>Reason</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Status</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaveRequests.map((req) => (
                                    <tr key={req._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#1e293b' }}>
                                            {req.faculty?.name} <span style={{ fontSize:'0.75rem', color: '#94a3b8', fontWeight: 'normal' }}>({req.faculty?.empId})</span>
                                        </td>
                                        <td style={{ padding: '15px', color: 'var(--primary)', fontWeight: '600' }}>
                                            {formatDate(req.fromDate)} <span style={{ color: '#94a3b8', margin: '0 5px' }}>to</span> {formatDate(req.toDate)}
                                        </td>
                                        <td style={{ padding: '15px', color: '#475569' }}>{req.reason.substring(0, 30)}...</td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            {req.status === 'Approved' ? <span style={{ background: '#ecfdf5', color: '#059669', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Approved</span>
                                            : req.status === 'Rejected' ? <span style={{ background: '#fef2f2', color: '#dc2626', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Rejected</span>
                                            : <span style={{ background: '#fffbeb', color: '#d97706', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Pending</span>}
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            {req.status === 'Pending' ? (
                                                <button onClick={() => { setSelectedRequest(req); setRemarks(""); setActionType("Substitute"); setSubstituteId(""); }} style={{ background: 'var(--primary-light)', border: '1px solid #bae6fd', color: 'var(--primary)', padding: '6px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                                    Review
                                                </button>
                                            ) : (
                                                <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>Processed</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* 🌟 REVIEW MODAL */}
            {selectedRequest && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '500px', borderRadius: '12px', padding: '25px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, color: 'var(--text-dark)', display: 'flex', alignItems: 'center', gap: '8px' }}><Clock size={20} color="var(--primary)"/> Review Leave Request</h3>
                            <button onClick={() => setSelectedRequest(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={24} /></button>
                        </div>

                        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                            <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}><strong style={{ color: '#64748b' }}>Faculty:</strong> {selectedRequest.faculty?.name}</p>
                            <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}><strong style={{ color: '#64748b' }}>Duration:</strong> {formatDate(selectedRequest.fromDate)} to {formatDate(selectedRequest.toDate)}</p>
                            <p style={{ margin: 0, fontSize: '0.9rem' }}><strong style={{ color: '#64748b' }}>Reason:</strong> {selectedRequest.reason}</p>
                        </div>

                        <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: 'var(--text-dark)' }}>Action to be taken:</h4>
                        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontSize: '0.9rem', color: actionType === 'Substitute' ? 'var(--primary)' : '#64748b', fontWeight: actionType === 'Substitute' ? 'bold' : 'normal' }}>
                                <input type="radio" name="action" checked={actionType === 'Substitute'} onChange={() => setActionType('Substitute')} />
                                <UserPlus size={16}/> Assign Substitute
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontSize: '0.9rem', color: actionType === 'CancelClasses' ? '#ef4444' : '#64748b', fontWeight: actionType === 'CancelClasses' ? 'bold' : 'normal' }}>
                                <input type="radio" name="action" checked={actionType === 'CancelClasses'} onChange={() => setActionType('CancelClasses')} />
                                <Megaphone size={16}/> Cancel Classes (Send Notice)
                            </label>
                        </div>

                        {actionType === 'Substitute' && (
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Select Proxy Faculty</label>
                                <select className="standard-input" value={substituteId} onChange={(e) => setSubstituteId(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}>
                                    <option value="" disabled>-- Select Faculty --</option>
                                    {faculties.filter(f => f._id !== selectedRequest.faculty._id).map(fac => (
                                        <option key={fac._id} value={fac._id}>{fac.name} ({fac.empId})</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div style={{ marginBottom: '25px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>HOD Remarks (Optional)</label>
                            <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="E.g., Approved, hand over keys to proxy." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>

                        <div style={{ display: 'flex', gap: '15px' }}>
                            <button onClick={handleApprove} disabled={isProcessing} style={{ flex: 1, background: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: isProcessing ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                                <CheckCircle size={18} /> Approve Leave
                            </button>
                            <button onClick={handleReject} disabled={isProcessing} style={{ flex: 1, background: '#ef4444', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: isProcessing ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                                <XCircle size={18} /> Reject Leave
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default HodLeaveApprovals;
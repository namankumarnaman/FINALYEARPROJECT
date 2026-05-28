import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { UserPlus, CheckCircle, XCircle, Clock, Loader2, Award, CheckSquare, Home, Building } from "lucide-react";

const HostelApplications = () => {
    const { token } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [bulkLoading, setBulkLoading] = useState(false);
    
    // Tab State
    const [activeTab, setActiveTab] = useState("Boys Hostel");

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/hostel/applications", { 
                headers: { Authorization: `Bearer ${token}` } 
            });
            setApplications(res.data);
        } catch (err) {
            console.error("Failed to fetch applications:", err);
            setApplications([]); 
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if(token) fetchApplications();
    }, [token, fetchApplications]);

    // Single Allocation/Action
    const updateStatus = async (id, newStatus) => {
        if(!window.confirm(`Are you sure you want to mark this as ${newStatus}? If approved, system will allocate room automatically.`)) return;
        
        setActionLoading(id);
        try {
            const res = await axios.put(`http://127.0.0.1:5000/api/hostel/applications/${id}/status`, 
                { status: newStatus }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            // Re-fetch to get updated room assignment details
            fetchApplications();
            alert(res.data.message);
        } catch (err) {
            alert(err.response?.data?.message || "Action failed.");
        } finally {
            setActionLoading(null);
        }
    };

    // Auto-Allocate All Pending
    const handleBulkApprove = async () => {
        if(!window.confirm("Run Auto-Allocation? System will allocate rooms based on CGPA and Semester match. Remaining will be waitlisted.")) return;
        
        setBulkLoading(true);
        try {
            const res = await axios.post(`http://127.0.0.1:5000/api/hostel/allocate`, {}, { 
                headers: { Authorization: `Bearer ${token}` }
            });
            alert(res.data.message);
            fetchApplications(); 
        } catch (err) {
            alert(err.response?.data?.error || "Bulk allocation failed.");
        } finally {
            setBulkLoading(false);
        }
    };

    // Filter logic based on Tabs
    const filteredApps = applications.filter(a => {
        const isBoysTab = activeTab === "Boys Hostel";
        const isMale = a.student?.gender === "Male";
        
        if (isBoysTab && !isMale) return false;
        if (!isBoysTab && isMale) return false;
        return true;
    }).sort((a, b) => {
        // Sort by Pending first, then by CGPA
        if (a.status === 'Pending' && b.status !== 'Pending') return -1;
        if (b.status === 'Pending' && a.status !== 'Pending') return 1;
        
        const cgpaA = typeof a.student?.cgpa === 'number' ? a.student.cgpa : 0;
        const cgpaB = typeof b.student?.cgpa === 'number' ? b.student.cgpa : 0;
        return cgpaB - cgpaA;
    });

    const pendingCount = filteredApps.filter(a => a.status === 'Pending').length;

    // --- UI Components ---
    const TabButton = ({ id, label }) => (
        <button
            onClick={() => setActiveTab(id)}
            style={{
                flex: 1, padding: '12px 20px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer',
                background: activeTab === id ? (id === 'Boys Hostel' ? '#0284c7' : '#ec4899') : 'white',
                color: activeTab === id ? 'white' : '#64748b',
                border: 'none', borderBottom: activeTab === id ? 'none' : '2px solid #e2e8f0',
                transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                borderRadius: activeTab === id ? '8px 8px 0 0' : '0'
            }}
        >
            <Building size={20}/> {label}
        </button>
    );

    return (
        <DashboardLayout title="Hostel Applications" role="hostel">
            
            {/* TABS FOR HOSTELS */}
            <div style={{ display: 'flex', marginBottom: '20px', background: 'transparent' }}>
                <TabButton id="Boys Hostel" label="Boys Hostel Queue" />
                <TabButton id="Girls Hostel" label="Girls Hostel Queue" />
            </div>

            <div className="card" style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                {/* Header Section */}
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ background: activeTab === 'Boys Hostel' ? '#e0f2fe' : '#fce7f3', padding: '10px', borderRadius: '8px' }}>
                            <UserPlus size={24} color={activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'} />
                        </div>
                        <div>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.25rem', fontWeight:'700' }}>Room Allocation Queue - {activeTab}</h4>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: '#64748b' }}>Pending applications sorted by Highest CGPA.</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {pendingCount > 0 && (
                            <button 
                                onClick={handleBulkApprove} 
                                disabled={bulkLoading}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#10b981', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)' }}
                            >
                                {bulkLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckSquare size={18} />}
                                Auto-Allocate All Pending ({pendingCount})
                            </button>
                        )}
                    </div>
                </div>

                {/* Table Section */}
                <div style={{ overflowX: 'auto' }}>
                    {loading ? (
                        <div style={{ padding: '60px 0', textAlign: 'center', color: '#64748b' }}>
                            <Loader2 className="animate-spin" size={32} style={{margin:'0 auto 10px auto', color: activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'}}/>
                            <p>Fetching student records...</p>
                        </div>
                    ) : filteredApps.length === 0 ? (
                        <div style={{ padding: '60px 0', textAlign: 'center', color: '#94a3b8' }}>
                            <UserPlus size={40} style={{margin:'0 auto 10px auto', opacity:0.5}}/>
                            <p style={{fontSize:'1.1rem'}}>No applications found in the {activeTab} queue.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: activeTab === 'Boys Hostel' ? '#f0f9ff' : '#fce7f3', color: activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899', borderBottom: `2px solid ${activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'}` }}>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem', width:'60px' }}>Rank</th>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem' }}>Student Details</th>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem' }}>Academics (CGPA)</th>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem' }}>Requirement</th>
                                    <th style={{ padding: '16px 24px', textAlign: 'center', fontSize:'0.9rem' }}>Status</th>
                                    <th style={{ padding: '16px 24px', textAlign: 'center', fontSize:'0.9rem' }}>Actions / Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredApps.map((app, index) => (
                                    <tr key={app._id} style={{ borderBottom: '1px solid #e2e8f0', transition:'background 0.2s', background: app.status === 'Pending' ? 'white' : '#f8fafc' }} onMouseOver={e => e.currentTarget.style.background = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.background = app.status === 'Pending' ? 'white' : '#f8fafc'}>
                                        
                                        <td style={{ padding: '16px 24px', fontWeight: 'bold', color: '#64748b' }}>
                                            #{index + 1}
                                        </td>
                                        
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ fontWeight: '700', color: '#0f172a', fontSize:'1.05rem', display:'flex', alignItems:'center', gap:'8px' }}>
                                                {app.student?.name} 
                                                <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '12px', background: app.student?.gender === 'Male' ? '#e0f2fe' : '#fce7f3', color: app.student?.gender === 'Male' ? '#0369a1' : '#be185d', fontWeight:'bold' }}>
                                                    {app.student?.gender}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop:'4px' }}>
                                                Reg: {app.student?.regNo || 'N/A'} | Roll: {app.student?.rollNo || 'N/A'} | {app.distance} KM away
                                            </div>
                                        </td>
                                        
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#0f172a', fontWeight: '700' }}>
                                                <Award size={16} color="#d97706" /> CGPA: {typeof app.student?.cgpa === 'number' ? app.student.cgpa : 'N/A'}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop:'4px' }}>
                                                {app.student?.branch || app.student?.department || 'Dept N/A'} - Sem {app.student?.semester || 'N/A'}
                                            </div>
                                        </td>

                                        <td style={{ padding: '16px 24px', color: '#334155', fontWeight: '600' }}>
                                            {app.roomPref}
                                            {app.roomPref === 'Single Bed' && (
                                                <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '2px' }}>*Requires Top CGPA</div>
                                            )}
                                        </td>
                                        
                                        <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                                            <span style={{ 
                                                background: app.status === 'Approved' ? '#dcfce7' : app.status === 'Rejected' ? '#fee2e2' : app.status === 'Waitlist' ? '#fef3c7' : '#f1f5f9', 
                                                color: app.status === 'Approved' ? '#15803d' : app.status === 'Rejected' ? '#b91c1c' : app.status === 'Waitlist' ? '#b45309' : '#475569', 
                                                padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700', display:'inline-block' 
                                            }}>
                                                {app.status}
                                            </span>
                                        </td>

                                        <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                                            {actionLoading === app._id ? <Loader2 size={24} className="animate-spin" style={{color:'#0284c7', margin: '0 auto'}} /> : (
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                                    
                                                    {app.status === 'Pending' ? (
                                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                            <button onClick={() => updateStatus(app._id, 'Approved')} style={{ background: '#10b981', color: 'white', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }} title="Approve & Allocate"><CheckCircle size={16} /></button>
                                                            <button onClick={() => updateStatus(app._id, 'Waitlist')} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }} title="Waitlist"><Clock size={16} /></button>
                                                            <button onClick={() => updateStatus(app._id, 'Rejected')} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }} title="Reject"><XCircle size={16} /></button>
                                                        </div>
                                                    ) : (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', background: app.status === 'Approved' ? '#f0fdf4' : '#fffbeb', border: `1px solid ${app.status === 'Approved' ? '#bbf7d0' : '#fde68a'}`, borderRadius: '6px', color: app.status === 'Approved' ? '#166534' : '#92400e', fontSize: '0.8rem', fontWeight: '600' }}>
                                                            {app.status === 'Approved' && <Home size={14} />} 
                                                            {app.allocatedRoom ? `Room ${app.allocatedRoom}` : (app.status === 'Waitlist' ? "Added to Waitlist" : "Application Rejected")}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
            
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default HostelApplications;
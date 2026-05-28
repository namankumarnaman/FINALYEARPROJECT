import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Wrench, CheckCircle, Clock, AlertTriangle, MessageSquare, Loader2, Building } from "lucide-react";

const HostelComplaints = () => {
    const { token } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    
    // Tab & Filter States
    const [activeTab, setActiveTab] = useState("Boys Hostel"); // Boys/Girls Tab
    const [filter, setFilter] = useState("Pending"); // Pending/Resolved/All

    const fetchComplaints = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/hostel/complaints", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComplaints(res.data);
        } catch (err) {
            console.error("Failed to load complaints:", err);
            setComplaints([]);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if(token) fetchComplaints();
    }, [token, fetchComplaints]);

    // Dynamic Status Update API Call
    const updateStatus = async (id) => {
        if(!window.confirm(`Mark this complaint as Resolved?`)) return;
        
        setActionLoading(id);
        try {
            await axios.put(`http://127.0.0.1:5000/api/hostel/complaints/${id}/resolve`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Update local state without refreshing entire page
            setComplaints(complaints.map(c => c._id === id ? { ...c, status: 'Resolved' } : c));
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update status.");
        } finally {
            setActionLoading(null);
        }
    };

    // Filter Logic based on BOTH Tab (Gender) and Status
    const filteredComplaints = complaints.filter(comp => {
        // 1. Tab Filter (Boys vs Girls)
        const isBoysTab = activeTab === "Boys Hostel";
        const isMale = comp.student?.gender === "Male";
        
        if (isBoysTab && !isMale) return false;
        if (!isBoysTab && isMale) return false;

        // 2. Status Filter
        if (filter !== "All" && comp.status !== filter) return false;

        return true;
    });

    // Theme colors based on active tab
    const themeColor = activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899';
    const bgLight = activeTab === 'Boys Hostel' ? '#e0f2fe' : '#fce7f3';

    // UI Components
    const TabButton = ({ id, label }) => (
        <button
            onClick={() => setActiveTab(id)}
            style={{
                flex: 1, padding: '12px 20px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer',
                background: activeTab === id ? themeColor : 'white',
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
        <DashboardLayout title="Hostel Maintenance & Complaints" role="hostel">
            
            {/* TABS FOR HOSTELS */}
            <div style={{ display: 'flex', marginBottom: '20px', background: 'transparent' }}>
                <TabButton id="Boys Hostel" label="Boys Hostel" />
                <TabButton id="Girls Hostel" label="Girls Hostel" />
            </div>

            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                {/* Header Section */}
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ background: bgLight, padding: '10px', borderRadius: '8px' }}>
                            <Wrench size={24} color={themeColor} />
                        </div>
                        <div>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '700' }}>
                                Issue Tracker - {activeTab}
                            </h4>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Resolve issues raised by hostel residents.</p>
                        </div>
                    </div>
                    
                    {/* Status Tabs */}
                    <div style={{ display: 'flex', background: '#e2e8f0', padding: '4px', borderRadius: '8px' }}>
                        {['Pending', 'Resolved', 'All'].map(tab => (
                            <button 
                                key={tab} 
                                onClick={() => setFilter(tab)}
                                style={{ background: filter === tab ? 'white' : 'transparent', color: filter === tab ? '#0f172a' : '#64748b', border: 'none', padding: '6px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s', boxShadow: filter === tab ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Complaints List Section */}
                <div style={{ padding: '20px' }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px', color: '#64748b' }}>
                            <Loader2 size={30} className="animate-spin" style={{ color: themeColor }} />
                            <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>Loading {activeTab} complaints...</span>
                        </div>
                    ) : filteredComplaints.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            <CheckCircle size={48} style={{ margin: '0 auto 10px auto', color: '#cbd5e1' }} />
                            <p>No {filter.toLowerCase()} complaints in {activeTab} right now!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {filteredComplaints.map((comp) => (
                                <div key={comp._id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '15px', background: comp.status === 'Resolved' ? '#f8fafc' : 'white', display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
                                    
                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start', flex: 1, minWidth: '300px' }}>
                                        <div style={{ background: comp.category === 'Electrical' ? '#fef3c7' : comp.category === 'Plumbing' ? '#e0f2fe' : '#f1f5f9', padding: '12px', borderRadius: '8px', color: comp.category === 'Electrical' ? '#d97706' : comp.category === 'Plumbing' ? '#0284c7' : '#475569' }}>
                                            {comp.category === 'Electrical' ? <AlertTriangle size={24}/> : comp.category === 'Plumbing' ? <Wrench size={24}/> : <MessageSquare size={24}/>}
                                        </div>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                                                <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>Room {comp.roomNo}</strong>
                                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>• Reported by {comp.student?.name || 'Unknown'}</span>
                                            </div>
                                            <p style={{ margin: '0 0 8px 0', color: '#334155', fontSize: '0.95rem' }}>{comp.description}</p>
                                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Clock size={12} /> Reported on: {new Date(comp.createdAt).toLocaleDateString()} at {new Date(comp.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                                        <span style={{ 
                                            background: comp.status === 'Resolved' ? '#dcfce7' : '#fee2e2',
                                            color: comp.status === 'Resolved' ? '#15803d' : '#dc2626',
                                            padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700'
                                        }}>
                                            {comp.status}
                                        </span>
                                        
                                        {comp.status === 'Pending' && (
                                            <button 
                                                onClick={() => updateStatus(comp._id)} 
                                                disabled={actionLoading === comp._id}
                                                style={{ background: themeColor, color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
                                            >
                                                {actionLoading === comp._id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />} 
                                                Mark as Resolved
                                            </button>
                                        )}
                                    </div>

                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default HostelComplaints;
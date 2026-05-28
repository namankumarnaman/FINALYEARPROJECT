import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
     Loader2, Eye, LogOut, X, User, Phone, 
    Home, FileText, CheckCircle, AlertCircle, Building, Search
} from "lucide-react";

const HostelRecords = () => {
    const { token } = useAuth();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filters & Search
    const [activeTab, setActiveTab] = useState("Boys Hostel"); // Professional Tab State
    const [searchQuery, setSearchQuery] = useState("");

    // Modal States
    const [viewModal, setViewModal] = useState(null);
    const [evictModal, setEvictModal] = useState(null);
    const [evictReason, setEvictReason] = useState("");
    const [evicting, setEvicting] = useState(false);

    const fetchRecords = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/hostel/applications", { 
                headers: { Authorization: `Bearer ${token}` } 
            });
            const activeAndPast = res.data.filter(app => app.status === 'Approved' || app.status === 'Evicted');
            setRecords(activeAndPast);
        } catch (err) {
            console.error("Failed to fetch records:", err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if(token) fetchRecords();
    }, [token, fetchRecords]);

    const handleEvictStudent = async (e) => {
        e.preventDefault();
        if(!evictReason.trim()) return alert("Please provide a reason for removing the student.");
        
        setEvicting(true);
        try {
            await axios.put(`http://127.0.0.1:5000/api/hostel/evict/${evictModal._id}`, 
                { reason: evictReason }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            alert("Student successfully removed from the hostel room.");
            setEvictModal(null);
            setEvictReason("");
            fetchRecords(); 
        } catch (err) {
            alert(err.response?.data?.message || "Failed to remove student.");
        } finally {
            setEvicting(false);
        }
    };

    // --- Search & Filter Logic ---
    const filteredRecords = records.filter(record => {
        // 1. Tab Filter (Boys/Girls)
        const isBoysHostelTab = activeTab === "Boys Hostel";
        const isStudentMale = record.student?.gender === "Male";
        
        if (isBoysHostelTab && !isStudentMale) return false;
        if (!isBoysHostelTab && isStudentMale) return false;

        // 2. Search Filter (Matches Name, RegNo, RollNo, or RoomNo)
        if (searchQuery.trim() !== "") {
            const q = searchQuery.toLowerCase();
            const name = record.student?.name?.toLowerCase() || "";
            const reg = record.student?.regNo?.toLowerCase() || "";
            const roll = record.student?.rollNo?.toLowerCase() || "";
            const room = record.allocatedRoom?.toString() || "";
            
            return name.includes(q) || reg.includes(q) || roll.includes(q) || room.includes(q);
        }

        return true;
    });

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
        <DashboardLayout title="Hostel Records" role="hostel">
            
            {/* TABS FOR HOSTELS */}
            <div style={{ display: 'flex', marginBottom: '20px', background: 'transparent' }}>
                <TabButton id="Boys Hostel" label="Boys Hostel" />
                <TabButton id="Girls Hostel" label="Girls Hostel" />
            </div>

            <div className="card" style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                {/* Header & Controls Section */}
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ background: activeTab === 'Boys Hostel' ? '#e0f2fe' : '#fce7f3', padding: '10px', borderRadius: '8px' }}>
                            <FileText size={24} color={activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'} />
                        </div>
                        <div>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.25rem', fontWeight:'700' }}>Hosteller Registry - {activeTab}</h4>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: '#64748b' }}>Manage active hostellers and past records.</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {/* Search Bar */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '10px', boxShadow:'0 1px 2px rgba(0,0,0,0.05)' }}>
                            <Search size={18} color="#64748b" />
                            <input 
                                type="text" 
                                placeholder="Search Name, Reg No, Room..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.95rem', minWidth: '220px' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div style={{ overflowX: 'auto' }}>
                    {loading ? (
                        <div style={{ padding: '60px 0', textAlign: 'center', color: '#64748b' }}>
                            <Loader2 className="animate-spin" size={32} style={{margin:'0 auto 10px auto', color: activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'}}/>
                            <p>Loading records...</p>
                        </div>
                    ) : filteredRecords.length === 0 ? (
                        <div style={{ padding: '60px 0', textAlign: 'center', color: '#94a3b8' }}>
                            <Building size={40} style={{margin:'0 auto 10px auto', opacity:0.5}}/>
                            <p style={{fontSize:'1.1rem'}}>No records found in {activeTab}.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: activeTab === 'Boys Hostel' ? '#f0f9ff' : '#fce7f3', color: activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899', borderBottom: `2px solid ${activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'}` }}>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem', width: '50px' }}>Sl No.</th>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem' }}>Student Info</th>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem' }}>Hostel & Room</th>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem', textAlign:'center' }}>Status</th>
                                    <th style={{ padding: '16px 24px', fontSize:'0.9rem', textAlign:'center' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRecords.map((record, index) => (
                                    <tr key={record._id} style={{ borderBottom: '1px solid #e2e8f0', transition:'background 0.2s', background: record.status === 'Evicted' ? '#f8fafc' : 'white' }} onMouseOver={e => e.currentTarget.style.background = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.background = record.status === 'Evicted' ? '#f8fafc' : 'white'}>
                                        
                                        {/* Serial Number */}
                                        <td style={{ padding: '16px 24px', fontWeight: 'bold', color: '#64748b' }}>
                                            {index + 1}
                                        </td>

                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ fontWeight: '700', color: '#0f172a', fontSize:'1.05rem', display:'flex', alignItems:'center', gap:'8px' }}>
                                                {record.student?.name || 'Unknown Student'} 
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop:'4px' }}>
                                                Reg: <strong>{record.student?.regNo || 'N/A'}</strong> | {record.student?.branch || record.student?.department || 'N/A'}
                                            </div>
                                        </td>
                                        
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0f172a', fontWeight: '700' }}>
                                                <Building size={16} color={record.student?.gender === 'Male' ? "#0284c7" : "#ec4899"} /> 
                                                {record.student?.gender === 'Male' ? 'Boys Hostel' : 'Girls Hostel'}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop:'4px' }}>
                                              Floor: <strong>{record.allocatedFloor !== undefined ? record.allocatedFloor : 'N/A'}</strong> | Room: <strong>{record.allocatedRoom || 'N/A'}</strong>
                                            </div>
                                        </td>
                                        
                                        <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                                            {record.status === 'Approved' ? (
                                                <span style={{ background: '#dcfce7', color: '#15803d', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700', display:'inline-flex', alignItems:'center', gap:'4px' }}>
                                                    <CheckCircle size={14}/> Active
                                                </span>
                                            ) : (
                                                <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700', display:'inline-flex', alignItems:'center', gap:'4px' }}>
                                                    <LogOut size={14}/> Removed
                                                </span>
                                            )}
                                        </td>

                                        <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                <button onClick={() => setViewModal(record)} style={{ background: '#f1f5f9', color: '#0284c7', border: '1px solid #cbd5e1', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', display:'flex', alignItems:'center', gap:'6px', fontWeight:'bold' }} title="View Full Details">
                                                    <Eye size={16} /> View
                                                </button>
                                                
                                                {record.status === 'Approved' && (
                                                    <button onClick={() => setEvictModal(record)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', display:'flex', alignItems:'center', gap:'6px', fontWeight:'bold' }} title="Remove from Hostel">
                                                        <LogOut size={16} /> Remove
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* ======================================================== */}
            {/* 1. VIEW FULL DETAILS MODAL (WITH PHOTO) */}
            {/* ======================================================== */}
            {viewModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '650px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', background: viewModal.student?.gender === 'Male' ? '#f0f9ff' : '#fdf2f8', borderBottom: '1px solid #e2e8f0' }}>
                            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', display:'flex', alignItems:'center', gap:'10px' }}>
                                <User size={24} color={viewModal.student?.gender === 'Male' ? '#0284c7' : '#ec4899'} /> Student Profile
                            </h2>
                            <button onClick={() => setViewModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={24} /></button>
                        </div>
                        
                        <div style={{ padding: '24px', display:'flex', flexDirection:'column', gap:'20px', maxHeight:'75vh', overflowY:'auto' }}>
                            
                            {/* Profile Header (Photo & Basic Info) */}
                            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', borderBottom: '2px solid #f1f5f9', paddingBottom: '20px' }}>
                                <img 
                                    src={viewModal.student?.profilePic || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"} 
                                    alt="Student Avatar" 
                                    style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${viewModal.student?.gender === 'Male' ? '#38bdf8' : '#f472b6'}`, padding: '2px' }}
                                />
                                <div>
                                    <h3 style={{ margin: '0 0 4px 0', fontSize: '1.4rem', color: '#0f172a' }}>{viewModal.student?.name || 'N/A'}</h3>
                                    <p style={{ margin: 0, color: '#475569', fontSize: '0.95rem', fontWeight: '500' }}>Reg No: {viewModal.student?.regNo || 'N/A'}</p>
                                    <div style={{ marginTop: '8px' }}>
                                        {viewModal.status === 'Approved' ? (
                                            <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '700' }}>Active Hosteller</span>
                                        ) : (
                                            <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '700' }}>Removed / Day Scholar</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Academic & Personal */}
                            <div>
                                <h4 style={{ margin: '0 0 10px 0', color: '#334155', borderBottom:'1px solid #f1f5f9', paddingBottom:'5px', fontSize: '1rem' }}>Academic & Personal</h4>
                                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', fontSize:'0.95rem', color: '#475569' }}>
                                    <p style={{margin:0}}><strong>Branch:</strong> {viewModal.student?.branch || viewModal.student?.department || 'N/A'} (Sem {viewModal.student?.semester || '-'})</p>
                                    <p style={{margin:0}}><strong>Roll No:</strong> {viewModal.student?.rollNo || 'N/A'}</p>
                                    <p style={{margin:0}}><strong>Mobile:</strong> {viewModal.student?.mobile || 'N/A'}</p>
                                    <p style={{margin:0}}><strong>Email:</strong> {viewModal.student?.email || 'N/A'}</p>
                                </div>
                            </div>

                            {/* Hostel Details */}
                            <div>
                                <h4 style={{ margin: '0 0 10px 0', color: '#334155', borderBottom:'1px solid #f1f5f9', paddingBottom:'5px', fontSize: '1rem' }}>Accommodation Info</h4>
                                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', fontSize:'0.95rem', background:'#f8fafc', padding:'15px', borderRadius:'8px', color: '#475569' }}>
                                    <p style={{margin:0}}><strong>Hostel:</strong> {viewModal.student?.gender === 'Male' ? 'Boys Hostel' : 'Girls Hostel'}</p>
                                    <p style={{margin:0}}><strong>Room No:</strong> {viewModal.allocatedRoom || 'N/A'} (Floor: {viewModal.allocatedFloor !== undefined ? viewModal.allocatedFloor : 'N/A'})</p>
                                    <p style={{margin:0}}><strong>Room Type:</strong> {viewModal.roomPref || 'N/A'}</p>
                                    <p style={{margin:0}}><strong>Distance from home:</strong> {viewModal.distance || '0'} KM</p>
                                    {viewModal.status === 'Evicted' && <p style={{margin:0, gridColumn:'span 2', color:'#dc2626'}}><strong>Removal Reason:</strong> {viewModal.allocationReason}</p>}
                                </div>
                            </div>

                            {/* Parents Details */}
                            <div>
                                <h4 style={{ margin: '0 0 10px 0', color: '#334155', borderBottom:'1px solid #f1f5f9', paddingBottom:'5px', fontSize: '1rem' }}>Family & Contact</h4>
                                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', fontSize:'0.95rem', color: '#475569' }}>
                                    <p style={{margin:0}}><strong>Father's Name:</strong> {viewModal.student?.fathersName || 'N/A'}</p>
                                    <p style={{margin:0}}><strong>Mother's Name:</strong> {viewModal.student?.mothersName || 'N/A'}</p>
                                    <p style={{margin:0, gridColumn:'span 2', display:'flex', gap:'6px', alignItems: 'center'}}><Phone size={16}/> <strong>Parent Mobile:</strong> {viewModal.student?.parentMobile || 'N/A'}</p>
                                    <p style={{margin:0, gridColumn:'span 2', display:'flex', gap:'6px', alignItems:'flex-start'}}><Home size={16} style={{minWidth:'16px', marginTop:'3px'}}/> <strong>Address:</strong> {viewModal.student?.address || 'N/A'}</p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* 2. REMOVE FROM HOSTEL MODAL */}
            {evictModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '450px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ padding: '20px', background: '#fef2f2', borderBottom: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <AlertCircle size={24} color="#dc2626" />
                            <h3 style={{ margin: 0, color: '#991b1b' }}>Remove Student</h3>
                        </div>
                        
                        <form onSubmit={handleEvictStudent} style={{ padding: '24px' }}>
                            <p style={{ margin: '0 0 15px 0', color: '#475569', fontSize: '0.95rem', lineHeight:'1.5' }}>
                                You are about to vacate room <strong>{evictModal.allocatedRoom}</strong> for <strong>{evictModal.student?.name}</strong>. The student will lose hostel access, but their record will be saved.
                            </p>
                            
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Reason for Removal / Leaving</label>
                            <input 
                                type="text" 
                                required
                                value={evictReason}
                                onChange={(e) => setEvictReason(e.target.value)}
                                placeholder="e.g., Course Completed, Disciplinary Action"
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', marginBottom: '20px' }}
                            />
                            
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setEvictModal(null)} style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                                <button type="submit" disabled={evicting} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display:'flex', alignItems:'center', gap:'8px' }}>
                                    {evicting ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} />} Confirm Removal
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default HostelRecords;
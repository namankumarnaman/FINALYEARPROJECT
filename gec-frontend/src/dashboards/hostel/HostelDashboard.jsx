import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    Building, Wrench, Coffee, Loader2, AlertCircle, 
    Bell, X, FileText, User
} from "lucide-react";

const HostelDashboard = () => {
    const { token } = useAuth();
    const navigate = useNavigate();
    
    // Dynamic States
    const [stats, setStats] = useState({ 
        boys: { totalCapacity: 0, occupied: 0, vacant: 0 }, 
        girls: { totalCapacity: 0, occupied: 0, vacant: 0 }, 
        pendingComplaints: 0 
    });
    const [todayMenu, setTodayMenu] = useState(null);
    const [notices, setNotices] = useState([]);
    const [selectedNotice, setSelectedNotice] = useState(null); 
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [statsRes, menuRes, noticesRes] = await Promise.all([
                axios.get("http://127.0.0.1:5000/api/hostel/stats", { headers: { Authorization: `Bearer ${token}` } }),
                axios.get("http://127.0.0.1:5000/api/hostel/mess/today", { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: null })),
                // Using /api/notice/staff to match backend structure correctly
                axios.get("http://127.0.0.1:5000/api/notice/staff", { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: [] }))
            ]);
            
            // Set dynamic stats from DB
            if (statsRes.data) {
                setStats(statsRes.data); 
            }

            // Set dynamic menu with timings
            if (menuRes.data) {
                setTodayMenu(menuRes.data);
            } else {
                setTodayMenu({ breakfast: "Not updated", lunch: "Not updated", snacks: "Not updated", dinner: "Not updated" });
            }

            // FILTER: Show only if 'audience' is Hostel or All Campus
            if (noticesRes.data && Array.isArray(noticesRes.data)) {
                const allowedAudiences = ["Hostel", "All Campus"];
                
                const relevantNotices = noticesRes.data.filter(notice => 
                    allowedAudiences.includes(notice.audience)
                );
                
                // Top 5 latest relevant notices
                setNotices(relevantNotices.slice(0, 5)); 
            }
        } catch (err) {
            console.error("Dashboard Error:", err);
            setError("Failed to load live data from the server. Please check your connection.");
        } finally {
            setLoading(false);
        }
    }, [token]);

   useEffect(() => {
        if (token) fetchDashboardData();
    }, [token, fetchDashboardData]);


    return (
        <DashboardLayout title="Hostel Administration" role="hostel">
            
            {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '12px 15px', borderRadius: '8px', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontWeight: '600' }}>
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '50px', color: '#0284c7' }}>
                    <Loader2 className="animate-spin" size={32} /> <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>Loading Dashboard...</span>
                </div>
            ) : (
                <div className="dashboard-grid">
                    
                    {/* LEFT COLUMN: Stats, Menu & Actions */}
                    <div className="left-col" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        
                        {/* LIVE VACANCY STATS (Boys & Girls) */}
                        <div className="stats-grid">
                            {/* Boys Hostel Stats */}
                            <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', borderTop: '4px solid #0284c7', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                                    <div style={{ background: '#e0f2fe', padding: '10px', borderRadius: '8px', color: '#0284c7' }}><Building size={20} /></div>
                                    <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>Boys Hostel</h3>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                    <div>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Vacant Beds</p>
                                        <h2 style={{ margin: 0, color: '#0284c7', fontSize: '2rem' }}>{stats.boys?.vacant || 0}</h2>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b' }}>Total Capacity: <strong>{stats.boys?.totalCapacity || 0}</strong></p>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Occupied: <strong>{stats.boys?.occupied || 0}</strong></p>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Girls Hostel Stats */}
                            <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', borderTop: '4px solid #ec4899', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                                    <div style={{ background: '#fce7f3', padding: '10px', borderRadius: '8px', color: '#ec4899' }}><Building size={20} /></div>
                                    <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>Girls Hostel</h3>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                    <div>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Vacant Beds</p>
                                        <h2 style={{ margin: 0, color: '#ec4899', fontSize: '2rem' }}>{stats.girls?.vacant || 0}</h2>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b' }}>Total Capacity: <strong>{stats.girls?.totalCapacity || 0}</strong></p>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Occupied: <strong>{stats.girls?.occupied || 0}</strong></p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* LIVE TODAY'S MENU WITH TIMINGS */}
                        <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                            <div style={{ background: '#f8fafc', padding: '15px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ margin: 0, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}><Coffee size={20} color="#0284c7" /> Today's Mess Menu</h4>
                                <Link to="/hostel/MessMenu" style={{ fontSize: '0.85rem', color: '#0284c7', textDecoration: 'none', fontWeight: 'bold' }}>Update Menu</Link>
                            </div>
                            <div className="menu-grid" style={{ padding: '20px' }}>
                                
                                <div style={{ padding: '15px', background: '#f0f9ff', borderRadius: '8px', borderLeft: '3px solid #0ea5e9' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <strong style={{ color: '#0369a1', fontSize: '0.85rem' }}>BREAKFAST</strong>
                                        <span style={{ fontSize: '0.7rem', color: '#0284c7', fontWeight: '600', background: 'white', padding: '2px 6px', borderRadius: '10px' }}>{todayMenu?.timings?.breakfast || "08:30 AM - 10:00 AM"}</span>
                                    </div>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', color: '#334155', fontWeight: '500' }}>{todayMenu?.breakfast || 'Pending'}</p>
                                </div>
                                
                                <div style={{ padding: '15px', background: '#f0fdf4', borderRadius: '8px', borderLeft: '3px solid #22c55e' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <strong style={{ color: '#15803d', fontSize: '0.85rem' }}>LUNCH</strong>
                                        <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: '600', background: 'white', padding: '2px 6px', borderRadius: '10px' }}>{todayMenu?.timings?.lunch || "01:00 PM - 02:00 PM"}</span>
                                    </div>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', color: '#334155', fontWeight: '500' }}>{todayMenu?.lunch || 'Pending'}</p>
                                </div>
                                
                                <div style={{ padding: '15px', background: '#fffbeb', borderRadius: '8px', borderLeft: '3px solid #f59e0b' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <strong style={{ color: '#b45309', fontSize: '0.85rem' }}>SNACKS</strong>
                                        <span style={{ fontSize: '0.7rem', color: '#d97706', fontWeight: '600', background: 'white', padding: '2px 6px', borderRadius: '10px' }}>{todayMenu?.timings?.snacks || "05:00 PM - 06:00 PM"}</span>
                                    </div>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', color: '#334155', fontWeight: '500' }}>{todayMenu?.snacks || 'Pending'}</p>
                                </div>
                                
                                <div style={{ padding: '15px', background: '#fef2f2', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <strong style={{ color: '#b91c1c', fontSize: '0.85rem' }}>DINNER</strong>
                                        <span style={{ fontSize: '0.7rem', color: '#dc2626', fontWeight: '600', background: 'white', padding: '2px 6px', borderRadius: '10px' }}>{todayMenu?.timings?.dinner || "08:00 PM - 10:00 PM"}</span>
                                    </div>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', color: '#334155', fontWeight: '500' }}>{todayMenu?.dinner || 'Pending'}</p>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* RIGHT COLUMN: Notice Board & Pending Complaints */}
                    <div className="right-col">
                        
                        {/* Notice Board */}
                        <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                            <div style={{ background: '#f1f5f9', padding: '15px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Bell size={20} color="#fbbf24" />
                                <h4 style={{ margin: 0, color: '#334155', fontSize: '1.1rem' }}>Notice Board</h4>
                            </div>
                            
                            <div style={{ padding: '15px', maxHeight: '500px', overflowY: 'auto' }}>
                                {notices.length === 0 ? (
                                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', textAlign: 'center', padding: '20px 0' }}>No recent notices.</p>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {notices.map(notice => (
                                            <div 
                                                key={notice._id} 
                                                onClick={() => setSelectedNotice(notice)}
                                                style={{ padding: '12px', background: '#f8fafc', borderLeft: '4px solid #0284c7', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s' }}
                                                onMouseOver={(e) => e.currentTarget.style.background = '#f1f5f9'}
                                                onMouseOut={(e) => e.currentTarget.style.background = '#f8fafc'}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                    {/* Tag for Notice Type (Hostel vs Campus) */}
                                                    <span style={{ fontSize: '0.7rem', color: notice.audience === 'Hostel' ? '#d97706' : '#16a34a', background: notice.audience === 'Hostel' ? '#fef3c7' : '#dcfce7', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                                                        {notice.audience === 'Hostel' ? 'Hostel Notice' : 'Campus Notice'}
                                                    </span>

                                                    <span style={{ fontSize: '0.7rem', color: '#64748b', background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                                                        {new Date(notice.createdAt || notice.date).toLocaleDateString('en-IN')}
                                                    </span>
                                                </div>
                                                <strong style={{ color: '#0f172a', fontSize: '0.95rem', display: 'block', marginBottom: '5px' }}>{notice.title}</strong>
                                                <p style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {notice.content || notice.description || "Click to read more..."}
                                                </p>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#0284c7', fontWeight: 'bold' }}>
                                                    <User size={12} /> By {notice.issuedByRole || (notice.publishedBy && notice.publishedBy.role) || 'Principal'}
                                                    
                                                    {/* Chota sa icon agur PDF attached hai toh bahar bhi dikhaye */}
                                                    {notice.fileUrl && <FileText size={12} style={{ marginLeft: 'auto', color: '#ef4444' }} />}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* LIVE Pending Complaints Mini-card */}
                        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '15px', borderRadius: '12px', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: '0.2s' }} onClick={() => navigate('/hostel/HostelComplaints')}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ background: '#fef3c7', padding: '10px', borderRadius: '50%', color: '#d97706' }}><Wrench size={20} /></div>
                                <div>
                                    <h4 style={{ margin: 0, color: '#92400e' }}>Pending Complaints</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#b45309' }}>Requires attention</p>
                                </div>
                            </div>
                            <h2 style={{ margin: 0, color: '#d97706' }}>{stats.pendingComplaints}</h2>
                        </div>

                    </div>

                </div>
            )}

            {/* NOTICE POPUP MODAL */}
            {selectedNotice && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px', boxSizing: 'border-box' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FileText size={24} color="#0284c7" /> Notice Details
                            </h2>
                            <button onClick={() => setSelectedNotice(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={24} /></button>
                        </div>
                        
                        <div style={{ padding: '24px', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <span style={{ fontSize: '0.75rem', color: selectedNotice.audience === 'Hostel' ? '#d97706' : '#16a34a', background: selectedNotice.audience === 'Hostel' ? '#fef3c7' : '#dcfce7', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                                    {selectedNotice.audience === 'Hostel' ? 'Hostel Notice' : 'Campus Notice'}
                                </span>
                            </div>

                            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.4rem', color: '#0f172a' }}>{selectedNotice.title}</h3>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '0.85rem', color: '#64748b', marginBottom: '20px', flexWrap: 'wrap' }}>
                                <span><strong>Published on:</strong> {new Date(selectedNotice.createdAt || selectedNotice.date).toLocaleDateString()}</span>
                                <span>|</span>
                                <span style={{ color: '#0284c7', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <User size={14} /> Issued By: {selectedNotice.issuedByRole || (selectedNotice.publishedBy && selectedNotice.publishedBy.role) || 'Principal'}
                                </span>
                            </div>
                            
                            <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#334155', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '20px', whiteSpace: 'pre-wrap' }}>
                                {selectedNotice.content || selectedNotice.description || "No description provided."}
                            </div>

                            {/* --- PDF VIEW / DOWNLOAD BUTTON ADDED HERE --- */}
                            {selectedNotice.fileUrl && (
                                <div style={{ marginTop: '20px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '15px' }}>
                                    <a 
                                        href={selectedNotice.fileUrl} 
                                        target="_blank" 
                                        rel="noreferrer" 
                                        style={{ background: '#0ea5e9', color: 'white', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', transition: 'background 0.2s' }}
                                        onMouseOver={(e) => e.currentTarget.style.background = '#0284c7'}
                                        onMouseOut={(e) => e.currentTarget.style.background = '#0ea5e9'}
                                    >
                                        <FileText size={16} /> View / Download Attachment
                                    </a>
                                </div>
                            )}
                            
                        </div>
                    </div>
                </div>
            )}
            
            {/* CSS for Responsiveness */}
            <style>{`
                @keyframes fadeIn { 
                    from { opacity: 0; transform: translateY(10px); } 
                    to { opacity: 1; transform: translateY(0); } 
                }

                /* Grid Layouts */
                .dashboard-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 24px;
                    align-items: start;
                }
                
                .stats-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 20px;
                }
                
                .menu-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 15px;
                }

                /* Media Queries for Tablet and Mobile */
                @media (max-width: 1024px) {
                    .dashboard-grid {
                        grid-template-columns: 1fr; /* Stack main columns on tablet */
                    }
                }

                @media (max-width: 640px) {
                    .stats-grid {
                        grid-template-columns: 1fr; /* Stack Boys and Girls hostel stats */
                    }
                    .menu-grid {
                        grid-template-columns: 1fr; /* Stack Breakfast, Lunch, etc. */
                    }
                }
            `}</style>
        </DashboardLayout>
    );
};

export default HostelDashboard;
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { BookMarked, BookmarkMinus, Bell, AlertTriangle, Loader2, X, Download, Megaphone, FileText, User } from "lucide-react";

const LibraryDashboard = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState({ totalBooks: 0, issuedBooks: 0, overdueCount: 0 });
    const [defaulters, setDefaulters] = useState([]);
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedNotice, setSelectedNotice] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };

                // 1. Fetch Stats
                const statsRes = await axios.get("http://127.0.0.1:5000/api/library/dashboard-stats", config);
                setStats(statsRes.data);

                // 2. Fetch Top Defaulters
                const defRes = await axios.get("http://127.0.0.1:5000/api/library/defaulters", config);
                setDefaulters(defRes.data.slice(0, 5));

                // 3. Fetch Notices (FILTER FOR LIBRARY & ALL CAMPUS)
                try {
                    const noticeRes = await axios.get("http://127.0.0.1:5000/api/notice/staff", config);
                    
                    // Filter: Only keep notices meant for Library OR All Campus
                    const allowedAudiences = ["Library", "All Campus"];
                    const relevantNotices = noticeRes.data.filter(n => allowedAudiences.includes(n.audience));
                    
                    setNotices(relevantNotices);
                } catch (noticeErr) {
                    console.warn("Notice fetch failed");
                }

            } catch (error) {
                console.error("Dashboard error:", error);
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchDashboardData();
    }, [token]);

    const calculateFine = (dueDate) => {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate); due.setHours(0, 0, 0, 0);
        const diffDays = Math.ceil((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
        return { days: diffDays, fine: diffDays * 5 };
    };

    if (loading) {
        return (
            <DashboardLayout title="Central Library" role="library">
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <Loader2 size={40} className="animate-spin" color="#0284c7" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Central Library" role="library">
            <div className="library-dashboard-grid">

                {/* LEFT COL */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    <div className="stats-wrapper-grid">
                        <div className="card" style={{ borderLeft: '5px solid #0284c7', padding: '20px', borderRadius: '12px', background: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <h3 style={{ fontSize: '1.8rem', color: '#0f172a', margin: '0 0 5px 0' }}>{stats.totalBooks}</h3>
                            <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>Total Books</span>
                        </div>
                        <div className="card" style={{ borderLeft: '5px solid #10b981', padding: '20px', borderRadius: '12px', background: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <h3 style={{ fontSize: '1.8rem', color: '#0f172a', margin: '0 0 5px 0' }}>{stats.issuedBooks}</h3>
                            <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>Currently Issued</span>
                        </div>
                        <div className="card" style={{ borderLeft: '5px solid #ef4444', padding: '20px', borderRadius: '12px', background: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <h3 style={{ fontSize: '1.8rem', color: '#0f172a', margin: '0 0 5px 0' }}>{stats.overdueCount}</h3>
                            <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>Overdue Defaults</span>
                        </div>
                    </div>

                    <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '15px' }}>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>Quick Desk Actions</h4>
                        </div>
                        <div className="quick-actions-grid">
                            <button onClick={() => navigate('/library/IssueReturn')} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem' }}>
                                <BookMarked size={18} /> Issue New Book
                            </button>
                            <button onClick={() => navigate('/library/IssueReturn')} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem' }}>
                                <BookmarkMinus size={18} /> Return / Renew Book
                            </button>
                        </div>
                    </div>

                    <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h4 style={{ margin: 0, color: '#dc2626', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                                <AlertTriangle size={20} /> Recent Defaulters
                            </h4>
                            <button onClick={() => navigate('/library/LibraryFines')} style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer' }}>View All</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {defaulters.length > 0 ? defaulters.map(d => {
                                const { days, fine } = calculateFine(d.dueDate);
                                return (
                                    <div key={d._id} style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div><strong>{d.student?.name}</strong><br /><small>Reg: {d.student?.regNo}</small></div>
                                        <div style={{ textAlign: 'right' }}><strong style={{ color: '#dc2626' }}>₹ {fine}</strong><br /><small>{days} Days Late</small></div>
                                    </div>
                                )
                            }) : <div style={{ textAlign: 'center', color: '#94a3b8' }}>No overdue books.</div>}
                        </div>
                    </div>
                </div>

                {/* RIGHT COL - PROFESSIONAL LIBRARY NOTICES */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '15px' }}>
                            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a', fontSize: '1.1rem' }}>
                                <Megaphone size={20} color="#0284c7" /> Notice Board
                            </h4>
                        </div>

                        <div style={{ maxHeight: '430px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '5px' }}>
                            {notices.length > 0 ? notices.map((notice, i) => (
                                <div key={notice._id || i} onClick={() => setSelectedNotice(notice)} style={{ padding: '16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderLeft: '4px solid #0284c7', borderRadius: '8px', cursor: 'pointer', transition: '0.2s' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginBottom: '6px' }}>
                                        
                                        {/* Tag for Notice Type (Library vs Campus) */}
                                        <span style={{ fontSize: '0.7rem', color: notice.audience === 'Library' ? '#0369a1' : '#15803d', background: notice.audience === 'Library' ? '#e0f2fe' : '#dcfce7', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                                            {notice.audience === 'Library' ? 'Library Notice' : 'Campus Notice'}
                                        </span>

                                        <span style={{ fontSize: '0.7rem', color: '#64748b', background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                                            {new Date(notice.createdAt || notice.date).toLocaleDateString('en-IN')}
                                        </span>
                                    </div>
                                    <strong style={{ color: '#0f172a', fontSize: '0.95rem', display: 'block', marginBottom: '4px' }}>{notice.title}</strong>
                                    <p style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {notice.description}
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#0284c7', fontWeight: 'bold' }}>
                                        <User size={12} /> By {notice.issuedByRole || (notice.publishedBy && notice.publishedBy.role) || 'Principal'}
                                    </div>
                                </div>
                            )) : (
                                <div style={{ textAlign: 'center', padding: '30px 10px', color: '#94a3b8' }}>
                                    <Bell size={40} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
                                    No recent notices found.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* NOTICE MODAL */}
            {selectedNotice && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, padding: '20px', boxSizing: 'border-box' }}>
                    <div style={{ background: '#f8fafc', borderRadius: '12px', width: '100%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden' }}>
                        <div style={{ padding: '20px 25px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}><FileText size={20} color="#0284c7" /> Notice Details</h3>
                            <button onClick={() => setSelectedNotice(null)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer' }}><X size={20} /></button>
                        </div>
                        <div style={{ padding: '25px', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <span style={{ fontSize: '0.75rem', color: selectedNotice.audience === 'Library' ? '#0369a1' : '#15803d', background: selectedNotice.audience === 'Library' ? '#e0f2fe' : '#dcfce7', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                                    {selectedNotice.audience === 'Library' ? 'Library Notice' : 'Campus Notice'}
                                </span>
                            </div>

                            <h2 style={{ margin: '0 0 10px 0', fontSize: '1.3rem' }}>{selectedNotice.title}</h2>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '0.85rem', color: '#64748b', marginBottom: '20px', flexWrap: 'wrap' }}>
                                <span><strong>Published on:</strong> {new Date(selectedNotice.createdAt || selectedNotice.date).toLocaleDateString()}</span>
                                <span>|</span>
                                <span style={{ color: '#0284c7', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <User size={14} /> Issued By: {selectedNotice.issuedByRole || (selectedNotice.publishedBy && selectedNotice.publishedBy.role) || 'Principal'}
                                </span>
                            </div>

                            <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{selectedNotice.description}</div>
                            
                            {(selectedNotice.fileUrl) && (
                                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                                    <a href={selectedNotice.fileUrl} target="_blank" rel="noreferrer" style={{ background: '#0284c7', color: 'white', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                                        <Download size={18} /> Download Attachment
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Responsive CSS */}
            <style>{`
                /* Grid Classes */
                .library-dashboard-grid {
                    display: grid;
                    grid-template-columns: 1.5fr 1fr;
                    gap: 25px;
                    align-items: start;
                }
                
                .stats-wrapper-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 20px;
                }
                
                .quick-actions-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 15px;
                }

                /* Media Queries */
                @media (max-width: 1024px) {
                    .library-dashboard-grid {
                        grid-template-columns: 1fr; /* Stack columns on tablet */
                    }
                }

                @media (max-width: 640px) {
                    .stats-wrapper-grid {
                        grid-template-columns: 1fr; /* Stack stats vertically on small screens */
                    }
                    .quick-actions-grid {
                        grid-template-columns: 1fr; /* Stack buttons vertically on small screens */
                    }
                }
            `}</style>
        </DashboardLayout>
    );
};

export default LibraryDashboard;
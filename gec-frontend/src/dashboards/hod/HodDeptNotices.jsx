import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Send, CalendarDays, Trash2, BellRing, Clock, ShieldAlert, FileText, X, Eye } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodDeptNotices = () => {
    const { token, user } = useAuth();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [targetSelection, setTargetSelection] = useState("Department Wide");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedViewNotice, setSelectedViewNotice] = useState(null); // Used for the modal

    const hodDept = user?.department === 'CECA' ? 'CECA' : user?.department || 'CE';

    const fetchNotices = useCallback(async () => {
        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/notice/hod/${hodDept}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const formattedNotices = res.data.map(notice => ({
                ...notice,
                issuedBy: notice.issuedByRole || "Principal"
            }));
            setNotices(formattedNotices);
        } catch (err) {
            console.error("Failed to load notices", err);
        } finally {
            setLoading(false);
        }
    }, [token, hodDept]);

    useEffect(() => {
        if (token) fetchNotices();
    }, [token, fetchNotices]);

    const handlePublish = async (e) => {
        e.preventDefault();
        if (!title.trim() || !description.trim()) return alert("Title and Description are required.");

        setIsSubmitting(true);

        try {
            await axios.post("http://127.0.0.1:5000/api/notice/publish", {
                title,
                description,
                category: 'Notice',
                audience: targetSelection, 
                department: hodDept,
                issuedByRole: 'HOD'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setTitle("");
            setDescription("");
            setTargetSelection("Department Wide");
            fetchNotices();
            alert("Notice published successfully!");
        } catch (err) {
            alert("Failed to publish notice. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("⚠️ Are you sure you want to permanently delete this notice?")) {
            try {
                await axios.delete(`http://127.0.0.1:5000/api/notice/delete/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setNotices(notices.filter(n => n._id !== id));
            } catch (err) {
                alert("Failed to delete notice. Check your network or permissions.");
            }
        }
    };

    const getTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const diffDays = Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return "Today";
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const principalNotices = notices.filter(n => n.issuedBy === 'Principal');
    const myNotices = notices.filter(n => n.issuedBy === 'HOD');

    return (
        <DashboardLayout title="Department Notices" role="hod">

            <div className="dashboard-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>

                {/* 1. LEFT COL: PUBLISH FORM */}
                <div className="left-col" style={{ flex: '1 1 400px' }}>
                    <div className="card" style={{ borderTop: '4px solid var(--primary)', position: 'sticky', top: '20px' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <BellRing size={20} color="var(--primary)" /> Publish New Notice
                            </h4>
                        </div>
                        <form onSubmit={handlePublish} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Notice Title <span style={{ color: '#ef4444' }}>*</span></label>
                                <input type="text" className="standard-input" placeholder="E.g., Mid-Term Exam Schedule" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Target Audience <span style={{ color: '#ef4444' }}>*</span></label>
                                <select className="standard-input" value={targetSelection} onChange={(e) => setTargetSelection(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '2px solid #e2e8f0', outline: 'none', background: 'white', fontWeight: 'bold', color: '#0f172a' }}>
                                    <option value="Department Wide">Everyone in Dept (Students & All Faculty)</option>
                                    <option value="Students Only">Only Students in Dept</option>
                                    <option value="All Faculty">All Faculty (Core & Cross-Assigned)</option>
                                    <option value="Core Faculty Only">Only Core Dept Faculty</option>
                                    <option value="Cross-Assigned Faculty Only">Only Cross-Assigned Faculty</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Notice Description <span style={{ color: '#ef4444' }}>*</span></label>
                                <textarea className="standard-input" rows="5" placeholder="Write your detailed notice message here..." value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical' }} required></textarea>
                            </div>
                            <button type="submit" disabled={isSubmitting} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', marginTop: '5px', fontWeight: 'bold', cursor: isSubmitting ? 'not-allowed' : 'pointer' }}>
                                {isSubmitting ? <Clock size={18} /> : <Send size={18} />}
                                {isSubmitting ? 'Publishing...' : 'Publish Notice'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* 2. RIGHT COL: PRINCIPAL'S NOTICES */}
                <div className="right-col" style={{ flex: '1 1 400px' }}>
                    <div className="card" style={{ height: '100%', maxHeight: '500px', display: 'flex', flexDirection: 'column' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', marginBottom: '15px' }}>
                            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626' }}>
                                <ShieldAlert size={20} color="#dc2626" /> Principal's Announcements
                            </h4>
                            <p style={{ margin: '3px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>Click on a notice to view details.</p>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '5px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {loading ? <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>Loading...</p> :
                                principalNotices.length === 0 ? (
                                    <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>No announcements from Principal yet.</p>
                                ) : (
                                    principalNotices.map((notice) => (
                                        <div
                                            key={notice._id}
                                            onClick={() => setSelectedViewNotice(notice)}
                                            style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', background: '#fff', borderLeft: '4px solid #dc2626', cursor: 'pointer', transition: '0.2s' }}
                                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'bold' }}>{notice.category.toUpperCase()}</span>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}><CalendarDays size={12} /> {getTimeAgo(notice.date)}</span>
                                            </div>
                                            <strong style={{ color: '#0f172a', fontSize: '0.95rem', display: 'block', marginBottom: '5px' }}>{notice.title}</strong>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', color: '#0284c7', fontWeight: '600' }}>
                                                <Eye size={14} /> View Notice
                                            </div>
                                        </div>
                                    ))
                                )}
                        </div>
                    </div>
                </div>
            </div>

            {/* BOTTOM SECTION: HOD'S PUBLISHED HISTORY */}
            <div style={{ marginTop: '25px' }}>
                <div className="card">
                    <div className="card-header" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px', textAlign: 'left', width: '100%', paddingLeft: '5px' }}>
                        <FileText size={22} color="#0284c7" />
                        <h4 style={{ margin: 0, color: '#0f172a' }}>My Published Notices History</h4>
                    </div>

                    {loading ? <p style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>Loading history...</p> :
                        myNotices.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                                <FileText size={40} style={{ opacity: 0.2, marginBottom: '10px' }} />
                                <p>You haven't published any notices yet.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '15px' }}>
                                {myNotices.map((notice) => (
                                    <div key={notice._id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '15px', background: 'white', position: 'relative' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', paddingRight: '20px' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <CalendarDays size={12} /> {getTimeAgo(notice.date)}
                                            </span>
                                        </div>

                                        <strong style={{ display: 'block', color: 'var(--text-dark)', fontSize: '1rem', marginBottom: '8px' }}>{notice.title}</strong>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', whiteSpace: 'pre-wrap', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {notice.description}
                                        </p>

                                        <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            
                                            {notice.audience !== 'All Internals' && notice.audience !== 'All Internal' && (
                                                <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#0284c7', background: '#f0f9ff', padding: '4px 10px', borderRadius: '4px' }}>
                                                    Target: {notice.audience}
                                                </div>
                                            )}

                                            <button
                                                onClick={() => handleDelete(notice._id)}
                                                style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', fontWeight: 'bold', marginLeft: 'auto' }}
                                            >
                                                <Trash2 size={14} /> Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                </div>
            </div>

            {/* POPUP MODAL FOR PRINCIPAL NOTICES */}
            {selectedViewNotice && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                    <div style={{ background: '#fff', borderRadius: '12px', width: '90%', maxWidth: '600px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>

                        <div style={{ padding: '20px 25px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <ShieldAlert size={24} color="#dc2626" />
                                <div>
                                    <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem' }}>From Principal's Desk</h3>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>Published on {new Date(selectedViewNotice.createdAt || selectedViewNotice.date).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedViewNotice(null)} style={{ background: '#e2e8f0', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', color: '#475569' }}><X size={20} /></button>
                        </div>

                        <div style={{ padding: '25px', overflowY: 'auto', flex: 1 }}>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                                <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                    Category: {selectedViewNotice.category}
                                </span>
                            </div>
                            <h2 style={{ margin: '0 0 15px 0', color: '#0f172a', lineHeight: '1.4' }}>{selectedViewNotice.title}</h2>
                            <p style={{ margin: 0, color: '#334155', fontSize: '1rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                {selectedViewNotice.description}
                            </p>
                        </div>

                        <div style={{ padding: '20px 25px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
                            {selectedViewNotice.fileUrl ? (
                                <a
                                    href={selectedViewNotice.fileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#0284c7', color: 'white', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', textDecoration: 'none' }}
                                >
                                    <FileText size={18} /> Download Attachment (PDF)
                                </a>
                            ) : (
                                <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic', padding: '10px 0' }}>No attachment provided.</span>
                            )}
                        </div>

                    </div>
                </div>
            )}

        </DashboardLayout>
    );
};

export default HodDeptNotices;
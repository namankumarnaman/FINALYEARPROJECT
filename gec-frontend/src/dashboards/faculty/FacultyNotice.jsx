import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Bell, Search, Filter, FileText, Calendar, ShieldAlert, Users, AlertCircle } from "lucide-react";

const FacultyNotice = () => {
    const { token } = useAuth();

    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");

    const fetchNotices = useCallback(async () => {
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/notice/faculty", {
                headers: { Authorization: `Bearer ${token}` }
            });

            const formattedNotices = res.data.map(notice => ({
                ...notice,
                issuedBy: notice.issuedByRole || "Principal"
            }));

            setNotices(formattedNotices);
            setError("");
        } catch (err) {
            setError("Unable to connect to the server to fetch notices.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchNotices();
    }, [token, fetchNotices]);

    const filteredNotices = notices.filter(notice => {
        const matchesSearch = notice.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            notice.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === "All" || notice.issuedBy === roleFilter;
        return matchesSearch && matchesRole;
    });

    const getIssuedByStyle = (role) => {
        if (role === "Principal") return { bg: '#fee2e2', text: '#dc2626', icon: <ShieldAlert size={14} /> };
        return { bg: '#e0f2fe', text: '#0284c7', icon: <Users size={14} /> };
    };

    return (
        <DashboardLayout title="Notice & Circulars" role="faculty">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <div style={{ background: '#f1f5f9', padding: '10px', borderRadius: '50%' }}>
                            <Bell size={24} color="#0f172a" />
                        </div>
                        <div>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem' }}>Official Notice Board</h4>
                            <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>View latest updates from Principal and Head of Department.</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 12px', flexGrow: 1 }}>
                            <Search size={18} color="#94a3b8" />
                            <input
                                type="text"
                                placeholder="Search by title or keyword..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.9rem', width: '100%', color: '#0f172a' }}
                            />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 12px', minWidth: '180px' }}>
                            <Filter size={18} color="#94a3b8" />
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.9rem', color: '#0f172a', width: '100%', cursor: 'pointer', fontWeight: '600' }}
                            >
                                <option value="All">All Authorities</option>
                                <option value="Principal">Principal Notices</option>
                                <option value="HOD">HOD Notices</option>
                            </select>
                        </div>
                    </div>
                </div>

                {error && (
                    <div style={{ padding: '15px', borderRadius: '8px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 'bold' }}>
                        <AlertCircle size={20} /> {error}
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', color: '#64748b', padding: '30px', fontWeight: 'bold' }}>Loading official notices...</p>
                    ) : filteredNotices.length === 0 && !error ? (
                        <div style={{ textAlign: 'center', background: 'white', padding: '40px 20px', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                            <Bell size={40} color="#cbd5e1" style={{ marginBottom: '10px' }} />
                            <p style={{ margin: 0, color: '#64748b', fontSize: '1rem', fontWeight: '600' }}>No notices found matching your criteria.</p>
                        </div>
                    ) : (
                        filteredNotices.map((notice) => {
                            const style = getIssuedByStyle(notice.issuedBy);
                            const noticeDate = new Date(notice.date);
                            const pdfLink = notice.fileUrl || notice.pdfUrl;

                            return (
                                <div key={notice._id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', display: 'flex', gap: '20px', alignItems: 'flex-start', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', position: 'relative', overflow: 'hidden' }}>

                                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: notice.category === 'Meeting' ? '#f59e0b' : '#0284c7' }}></div>

                                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', minWidth: '70px', padding: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                        <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>{noticeDate.toLocaleString('default', { month: 'short' })}</span>
                                        <span style={{ fontSize: '1.8rem', color: '#0f172a', fontWeight: '900', lineHeight: '1' }}>{noticeDate.getDate()}</span>
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600', marginTop: '4px' }}>{noticeDate.getFullYear()}</span>
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                            <span style={{ background: style.bg, color: style.text, padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                {style.icon} {notice.issuedBy} {notice.issuedBy === 'HOD' && `(${notice.department})`}
                                            </span>
                                            <span style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                                {notice.category?.toUpperCase() || 'NOTICE'}
                                            </span>
                                            <span style={{ color: '#94a3b8', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}>
                                                <Calendar size={12} /> {noticeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <h4 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '1.15rem', lineHeight: '1.4' }}>{notice.title}</h4>
                                        <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem', lineHeight: '1.5' }}>{notice.description}</p>
                                    </div>

                                    <div style={{ minWidth: '140px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                        {pdfLink ? (
                                            <a href={pdfLink} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '700', textDecoration: 'none' }}>
                                                <FileText size={16} color="#0284c7" /> Download PDF
                                            </a>
                                        ) : (
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f8fafc', color: '#94a3b8', padding: '8px 16px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600', border: '1px dashed #cbd5e1' }}>
                                                No Attachment
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default FacultyNotice;
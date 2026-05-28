import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Bell, CalendarDays, AlertTriangle, Info, Download, FileText, Loader } from "lucide-react";

const Notices = () => {
    const { token } = useAuth();
    const [noticesData, setNoticesData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch notices from the backend specifically for the logged-in student
    useEffect(() => {
        const fetchNotices = async () => {
            setLoading(true);
            try {
                // Changed the API endpoint to use the correct student route
                const res = await axios.get("http://127.0.0.1:5000/api/notice/student", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setNoticesData(res.data);
            } catch (err) {
                console.error("Failed to fetch notices:", err);
                setError("Unable to load notices at this time.");
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchNotices();
        }
    }, [token]);

    return (
        <DashboardLayout title="Notice Board & Circulars" role="student">
            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                
                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Bell size={24} color="#0284c7" /> Latest Announcements
                    </h4>
                    <span style={{ fontSize: '0.85rem', color: '#64748b', background: '#f1f5f9', padding: '6px 12px', borderRadius: '20px', fontWeight: '600' }}>
                        Showing official college circulars
                    </span>
                </div>
                
                {error && (
                    <div style={{ padding: '15px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', border: '1px solid #fca5a5', fontWeight: '600', marginBottom: '20px' }}>
                        {error}
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            <Loader size={32} style={{ animation: 'spin 2s linear infinite', margin: '0 auto 10px', color: '#0284c7' }} />
                            Fetching latest notices...
                        </div>
                    ) : noticesData.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '10px', color: '#64748b', fontWeight: '600' }}>
                            No new notices or circulars available at the moment.
                        </div>
                    ) : (
                        noticesData.map((notice) => {
                            // Logic to highlight Principal notices as "High" priority for UI
                            const isPrincipal = notice.issuedByRole === 'Principal';

                            return (
                                <div key={notice._id} style={{ 
                                    display: 'flex', flexDirection: 'column', padding: '20px', 
                                    background: isPrincipal ? '#fffbeb' : '#f8fafc', 
                                    borderRadius: '10px', 
                                    border: '1px solid',
                                    borderColor: isPrincipal ? '#fde68a' : '#e2e8f0',
                                    borderLeft: isPrincipal ? '5px solid #dc2626' : '5px solid #0284c7',
                                    transition: '0.3s',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                            <div style={{ padding: '10px', background: isPrincipal ? '#fee2e2' : '#e0f2fe', color: isPrincipal ? '#dc2626' : '#0284c7', borderRadius: '8px' }}>
                                                {isPrincipal ? <AlertTriangle size={20} /> : <Info size={20} />}
                                            </div>
                                            <div>
                                                <h3 style={{ margin: '0 0 5px 0', fontSize: '1.15rem', color: '#1e293b', fontWeight: '700', lineHeight: '1.3' }}>{notice.title}</h3>
                                                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: isPrincipal ? '#b45309' : '#0369a1', background: 'white', padding: '2px 8px', borderRadius: '12px', border: isPrincipal ? '1px solid #fcd34d' : '1px solid #bae6fd' }}>
                                                    {notice.category || "General"}
                                                </span>
                                            </div>
                                        </div>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#64748b', fontWeight: '600', background: 'white', padding: '6px 12px', borderRadius: '20px', border: '1px solid #cbd5e1' }}>
                                            <CalendarDays size={14} color="#94a3b8" /> {new Date(notice.createdAt || notice.date).toLocaleDateString()}
                                        </span>
                                    </div>
                                    
                                    <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: '10px 0 20px 0', whiteSpace: 'pre-wrap' }}>
                                        {notice.description}
                                    </p>
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #cbd5e1', paddingTop: '15px', marginTop: 'auto', flexWrap: 'wrap', gap: '15px' }}>
                                        <strong style={{ fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            Issued By: <span style={{ color: isPrincipal ? '#dc2626' : '#0284c7' }}>
                                                {isPrincipal ? 'Principal Office' : `Head of Department (${notice.department})`}
                                            </span>
                                        </strong>
                                        
                                        {/* PDF Download Button - Only renders if a fileUrl exists in the database */}
                                        {notice.fileUrl && (
                                            <a 
                                                href={notice.fileUrl} 
                                                target="_blank" 
                                                rel="noreferrer" 
                                                style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#e0f2fe', color: '#0284c7', padding: '8px 16px', borderRadius: '8px', textDecoration: 'none', fontWeight: '700', fontSize: '0.9rem', transition: '0.2s' }}
                                            >
                                                <FileText size={16} /> View Circular <Download size={16} style={{marginLeft: '4px'}}/>
                                            </a>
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

export default Notices;
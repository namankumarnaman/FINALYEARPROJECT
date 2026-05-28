import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { 
    Users, Briefcase, FileText, 
    BellRing, CalendarX, AlertTriangle, Clock, Radio, X, Download, ChevronRight, UserX
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodDashboard = () => {
    const { token, user } = useAuth();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [todaysClasses, setTodaysClasses] = useState([]); 
    const [selectedViewNotice, setSelectedViewNotice] = useState(null);

    const [stats, setStats] = useState({
        totalStudents: 0,
        totalFaculty: 0,
        pendingLeaves: [],
        openGrievances: [],
        clashes: [],
        notices: []
    });

    const hodDept = user?.department === 'CECA' ? 'CECA' : user?.department || 'CE';
    const displayDeptName = (hodDept === 'CE' || hodDept === 'CECA') ? 'CE & CECA' : hodDept;

    // Period ID mapping for dynamic real-time tracking
    const periodTimings = {
        "P1": "10:00 AM - 11:00 AM",
        "P2": "11:00 AM - 12:00 PM",
        "P3": "12:00 PM - 01:00 PM",
        "P4": "01:00 PM - 02:00 PM",
        "P5": "02:00 PM - 03:00 PM",
        "P6": "03:00 PM - 04:00 PM",
        "P7": "04:00 PM - 05:00 PM",
        "P8": "05:00 PM - 06:00 PM",
        "1": "10:00 AM - 11:00 AM",
        "2": "11:00 AM - 12:00 PM",
        "3": "12:00 PM - 01:00 PM",
        "4": "01:00 PM - 02:00 PM",
        "5": "02:00 PM - 03:00 PM"
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!token) return;
            setLoading(true);
            try {
                const headers = { Authorization: `Bearer ${token}` };

                const [reportRes, leaveRes, grievanceRes, clashRes, noticeRes, todayClassesRes] = await Promise.all([
                    axios.get(`http://127.0.0.1:5000/api/academic/department-report?branch=${hodDept}`, { headers }).catch(() => ({ data: {} })),
                    axios.get(`http://127.0.0.1:5000/api/leave/department/${hodDept}`, { headers }).catch(() => ({ data: [] })),
                    axios.get(`http://127.0.0.1:5000/api/grievance/incoming/${hodDept}`, { headers }).catch(() => ({ data: [] })),
                    axios.get(`http://127.0.0.1:5000/api/academic/timetable/clashes?branch=${hodDept}`, { headers }).catch(() => ({ data: [] })),
                    axios.get(`http://127.0.0.1:5000/api/notice/hod/${hodDept}`, { headers }).catch(() => ({ data: [] })),
                    axios.get(`http://127.0.0.1:5000/api/academic/timetable/today?branch=${hodDept}`, { headers }).catch(() => ({ data: [] }))
                ]);

                const pendingLeaves = (leaveRes.data || []).filter(l => l.status === 'Pending');
                const openGrievances = (grievanceRes.data || []).filter(g => g.status === 'Pending' || g.status === 'In Progress');

                const principalNoticesOnly = (noticeRes.data || [])
                    .filter(n => n.issuedByRole === 'Principal')
                    .slice(0, 5);

                setStats({
                    totalStudents: reportRes.data.totalStudents || 0,
                    totalFaculty: reportRes.data.facultyCount || 0,
                    pendingLeaves,
                    openGrievances,
                    clashes: clashRes.data || [],
                    notices: principalNoticesOnly
                });

                setTodaysClasses(todayClassesRes.data || []);

            } catch (error) {
                console.error("Dashboard data fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [token, hodDept]);

    const getTimeAgo = (dateString) => {
        const diffDays = Math.floor((new Date() - new Date(dateString)) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return "Today";
        if (diffDays === 1) return "Yesterday";
        return `${diffDays} days ago`;
    };

    const isClassLive = (timeStr) => {
        if (!timeStr || !timeStr.includes('-')) return false;
        
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        const [startStr, endStr] = timeStr.split('-').map(s => s.trim());

        const parseTime = (tStr) => {
            if (!tStr) return 0;
            const [time, modifier] = tStr.split(' ');
            let [hours, minutes] = time.split(':');
            hours = parseInt(hours, 10);
            if (hours === 12) hours = 0;
            if (modifier === 'PM') hours += 12;
            return hours * 60 + parseInt(minutes, 10);
        };

        const startMins = parseTime(startStr);
        const endMins = parseTime(endStr);

        return currentTime >= startMins && currentTime <= endMins;
    };

    return (
        <DashboardLayout title={`HOD Dashboard (${displayDeptName})`} role="hod">
            
            {stats.clashes.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                    <div style={{ background: '#fef2f2', border: '1px solid #f87171', padding: '12px 20px', borderRadius: '8px', color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' }}>
                        <AlertTriangle size={20} /> 
                        <span>Warning: You have {stats.clashes.length} unresolved timetable clashes!</span>
                    </div>
                </div>
            )}

            {loading ? (
                <div style={{ textAlign: 'center', padding: '50px', color: '#64748b' }}>
                    <Clock size={40} style={{ animation: 'spin 2s linear infinite', marginBottom: '10px' }} />
                    <p>Loading your smart dashboard...</p>
                </div>
            ) : (
                <>
                    <div className="dashboard-grid">
                        <div className="left-col" style={{ flex: 1.5, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
                                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ background: '#eff6ff', color: '#3b82f6', padding: '12px', borderRadius: '10px' }}><Briefcase size={24} /></div>
                                    <div><h3 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b' }}>{stats.totalFaculty}</h3><span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Active Faculty</span></div>
                                </div>
                                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ background: '#dcfce7', color: '#16a34a', padding: '12px', borderRadius: '10px' }}><Users size={24} /></div>
                                    <div><h3 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b' }}>{stats.totalStudents}</h3><span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Total Students</span></div>
                                </div>
                                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ background: '#fef3c7', color: '#d97706', padding: '12px', borderRadius: '10px' }}><CalendarX size={24} /></div>
                                    <div><h3 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b' }}>{stats.pendingLeaves.length}</h3><span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Pending Leaves</span></div>
                                </div>
                                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ background: '#f3e8ff', color: '#9333ea', padding: '12px', borderRadius: '10px' }}><FileText size={24} /></div>
                                    <div><h3 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b' }}>{stats.openGrievances.length}</h3><span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Active Issues</span></div>
                                </div>
                            </div>

                            <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
                                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h4 style={{ margin: 0 }}>Action Required: Leave Requests</h4>
                                    <span 
                                        onClick={() => navigate('/hod/HodLeaveApprovals')} 
                                        style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '600', cursor: 'pointer', transition: '0.2s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                                        onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                                    >
                                        View All <ChevronRight size={14} />
                                    </span>
                                </div>
                                <div style={{ overflowX: 'auto' }}>
                                    {stats.pendingLeaves.length === 0 ? (
                                        <p style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>No pending leave requests.</p>
                                    ) : (
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                                            <thead>
                                                <tr style={{ background: '#f8fafc', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                                                    <th style={{ padding: '12px 15px' }}>Faculty Name</th>
                                                    <th style={{ padding: '12px 15px' }}>Reason</th>
                                                    <th style={{ padding: '12px 15px' }}>Start Date</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {stats.pendingLeaves.slice(0, 4).map(leave => (
                                                    <tr key={leave._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                        <td style={{ padding: '15px', fontWeight: 'bold' }}>{leave.faculty?.name}</td>
                                                        <td style={{ padding: '15px', color: '#475569' }}>{leave.reason.substring(0, 30)}...</td>
                                                        <td style={{ padding: '15px', color: 'var(--primary)', fontWeight: '600' }}>{new Date(leave.fromDate).toLocaleDateString('en-IN', {day:'2-digit', month:'short'})}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="right-col" style={{ flex: 1 }}>
                            <div className="card" style={{ height: '100%' }}>
                                <div className="card-header" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <BellRing size={20} color="#0284c7" /> Principal's Notices
                                    </h4>
                                    <span 
                                        onClick={() => navigate('/hod/dept-notices')} 
                                        style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: '#0284c7', fontWeight: '600', cursor: 'pointer', transition: '0.2s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                                        onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                                    >
                                        View All <ChevronRight size={14} />
                                    </span>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {stats.notices.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#94a3b8' }}>No recent notices from Principal.</p>
                                    ) : (
                                        stats.notices.map(notice => {
                                            const isPrincipal = notice.issuedByRole === 'Principal'; 
                                            return (
                                                <div 
                                                    key={notice._id} 
                                                    onClick={() => setSelectedViewNotice(notice)}
                                                    style={{ 
                                                        background: '#f8fafc', 
                                                        border: '1px solid #e2e8f0', 
                                                        borderRadius: '8px', 
                                                        padding: '15px', 
                                                        borderLeft: `3px solid ${isPrincipal ? '#dc2626' : '#0284c7'}`,
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = '#f1f5f9';
                                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                                        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.backgroundColor = '#f8fafc';
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.boxShadow = 'none';
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                                        <strong style={{ color: '#1e293b', fontSize: '0.95rem' }}>{notice.title}</strong>
                                                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{getTimeAgo(notice.createdAt || notice.date)}</span>
                                                    </div>
                                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569' }}>{notice.description.substring(0, 60)}...</p>
                                                    
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                                                        {isPrincipal ? (
                                                            <span style={{ fontSize: '0.7rem', background: '#fee2e2', color: '#dc2626', padding: '2px 6px', borderRadius: '4px' }}>From Principal</span>
                                                        ) : (
                                                            <span style={{ fontSize: '0.7rem', background: '#e0f2fe', color: '#0284c7', padding: '2px 6px', borderRadius: '4px' }}>Department Notice</span>
                                                        )}
                                                        
                                                        {notice.fileUrl && (
                                                            <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                                                <FileText size={12}/> Has Attachment
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="card" style={{ marginTop: '20px', borderTop: '4px solid #10b981' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Radio size={20} color="#10b981" /> Today's Class Schedule & Live Tracker
                            </h4>
                            <span 
                                onClick={() => navigate('/hod/HodTodayAttendance')} 
                                style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: '#10b981', fontWeight: '600', cursor: 'pointer', transition: '0.2s' }}
                                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                            >
                                View All <ChevronRight size={14} />
                            </span>
                        </div>
                        
                        <div style={{ display: 'flex', overflowX: 'auto', gap: '15px', padding: '15px 5px' }}>
                            {todaysClasses.length === 0 ? (
                                <p style={{ color: '#64748b', fontStyle: 'italic', margin: '10px 0' }}>No classes scheduled for today.</p>
                            ) : (
                                todaysClasses
                                    // 🟢 FILTER: LUNCH, GAP aur LIBRARY ko remove karna
                                    .filter(cls => {
                                        if (!cls.subject) return false;
                                        const subjectName = typeof cls.subject === 'string' 
                                            ? cls.subject.toUpperCase() 
                                            : (cls.subject?.subjectName?.toUpperCase() || '');
                                        
                                        return !['GAP', 'LUNCH', 'LIBRARY'].includes(subjectName);
                                    })
                                    .map(cls => {
                                        const mappedTime = periodTimings[cls.periodId] || `Period ${cls.periodId}`;
                                        const liveNow = isClassLive(mappedTime);
                                        return { ...cls, mappedTime, liveNow };
                                    })
                                    .sort((a, b) => {
                                        if (a.liveNow && !b.liveNow) return -1;
                                        if (!a.liveNow && b.liveNow) return 1;
                                        return parseInt(a.semester) - parseInt(b.semester); 
                                    })
                                    .map(cls => (
                                        <div key={cls._id} style={{ 
                                            minWidth: '260px', 
                                            background: cls.liveNow ? '#ecfdf5' : 'white', 
                                            border: `1px solid ${cls.liveNow ? '#34d399' : '#e2e8f0'}`, 
                                            borderRadius: '10px', 
                                            padding: '15px',
                                            boxShadow: cls.liveNow ? '0 4px 10px rgba(16, 185, 129, 0.15)' : 'none',
                                            position: 'relative',
                                            transition: '0.2s'
                                        }}>
                                            {cls.liveNow && (
                                                <div style={{ position: 'absolute', top: '-6px', right: '-6px', display: 'flex', alignItems: 'center', gap: '4px', background: '#10b981', color: 'white', padding: '4px 8px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold', zIndex: 10 }}>
                                                    <span style={{ width: '6px', height: '6px', background: 'white', borderRadius: '50%', animation: 'blink 1s infinite' }}></span> LIVE NOW
                                                </div>
                                            )}

                                            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: cls.liveNow ? '#059669' : 'var(--primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <Clock size={14} /> {cls.mappedTime}
                                            </div>
                                            
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                                                <div>
                                                    <h5 style={{ margin: '0 0 5px 0', color: '#1e293b', fontSize: '1.05rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {cls.subject?.subjectName}
                                                    </h5>
                                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                                        Sem {cls.semester} | {cls.subject?.subjectCode}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px dashed ${cls.liveNow ? '#a7f3d0' : '#e2e8f0'}`, paddingTop: '10px', marginTop: '5px' }}>
                                                {cls.faculty ? (
                                                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#334155' }}>{cls.faculty?.name}</div>
                                                ) : (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                        <UserX size={12} /> Not Assigned
                                                    </div>
                                                )}

                                                <div style={{ background: cls.liveNow ? '#d1fae5' : '#f1f5f9', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', color: '#475569' }}>
                                                    Room {cls.roomNumber || 'TBA'}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                            )}
                        </div>
                        <style>{`@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } 100% { opacity: 1; } }`}</style>
                    </div>

                    {/* MODAL: NOTICE VIEW KARNE KE LIYE */}
                    {selectedViewNotice && (
                        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                            <div style={{ background: 'white', width: '90%', maxWidth: '600px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                                
                                <div style={{ background: '#f8fafc', padding: '20px 25px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                            <span style={{ background: selectedViewNotice.issuedByRole === 'Principal' ? '#fee2e2' : '#e0f2fe', color: selectedViewNotice.issuedByRole === 'Principal' ? '#dc2626' : '#0284c7', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                {selectedViewNotice.category || 'Notice'}
                                            </span>
                                            <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                                                {new Date(selectedViewNotice.createdAt || selectedViewNotice.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </span>
                                        </div>
                                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.4rem', lineHeight: '1.3' }}>
                                            {selectedViewNotice.title}
                                        </h2>
                                    </div>
                                    <button onClick={() => setSelectedViewNotice(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '5px' }}>
                                        <X size={24} />
                                    </button>
                                </div>

                                <div style={{ padding: '25px', maxHeight: '60vh', overflowY: 'auto' }}>
                                    <div style={{ background: '#f1f5f9', padding: '15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                        <span style={{ fontSize: '0.85rem', color: '#475569' }}>
                                            <strong>From: </strong> {selectedViewNotice.issuedByRole === 'Principal' ? 'Principal Office' : 'Department Head'}
                                        </span>
                                        <span style={{ fontSize: '0.85rem', color: '#475569' }}>
                                            <strong>To: </strong> {selectedViewNotice.audience || selectedViewNotice.targetAudience}
                                        </span>
                                    </div>

                                    <div style={{ color: '#334155', fontSize: '1rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                        {selectedViewNotice.description}
                                    </div>
                                </div>

                                <div style={{ background: '#f8fafc', padding: '20px 25px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    {selectedViewNotice.fileUrl ? (
                                        <a 
                                            href={selectedViewNotice.fileUrl}
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#0284c7', color: 'white', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem', transition: '0.2s' }}
                                        >
                                            <Download size={18} /> View / Download Attached PDF
                                        </a>
                                    ) : (
                                        <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>No document attached to this notice.</span>
                                    )}
                                    <button onClick={() => setSelectedViewNotice(null)} style={{ background: 'white', border: '1px solid #cbd5e1', padding: '10px 20px', borderRadius: '8px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>
                                        Close
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}

                </>
            )}
        </DashboardLayout>
    );
};

export default HodDashboard;
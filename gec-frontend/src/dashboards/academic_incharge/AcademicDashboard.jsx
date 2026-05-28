import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    Users, GraduationCap, Building, Calendar, AlertTriangle, 
    CheckCircle, Clock, Loader2
} from "lucide-react";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

const AcademicDashboard = () => {
    const { token } = useAuth();
    const [loading, setLoading] = useState(true);
    
    // States for Dashboard Data
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalFaculty: 0,
        totalDepartments: 0 
    });
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [clashReports, setClashReports] = useState([]);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };

            //   SMART FIX: Removed the non-existent department API.
            const [studentRes, staffRes, eventsRes, clashesRes] = await Promise.allSettled([
                axios.get(`${API_URL}/student/approved`, { headers }),
                axios.get(`${API_URL}/staff/all`, { headers }),
                axios.get(`${API_URL}/incharge/calendar`, { headers }),
                axios.get(`${API_URL}/academic/timetable/clashes?status=Pending`, { headers })
            ]);

            // ============================================
            // 1. STUDENTS LOGIC
            // ============================================
            const students = studentRes.status === 'fulfilled'
                ? (studentRes.value.data.data || studentRes.value.data || [])
                : [];
            const totalActiveStudents = students.length;

            // ============================================
            // 2. FACULTY & DEPARTMENT LOGIC (Combined)
            // ============================================
            const staffArray = staffRes.status === 'fulfilled'
                ? (Array.isArray(staffRes.value.data) ? staffRes.value.data : [])
                : [];

            const uniqueStaff = new Set();
            const uniqueDepartments = new Set(); //   NAYA: To count unique departments

            staffArray.forEach(staff => {
                // Count unique staff members
                if (staff.email) uniqueStaff.add(staff.email);
                else if (staff._id) uniqueStaff.add(staff._id.toString());

                //   Count unique departments from staff data
                if (staff.department && staff.department.trim() !== "") {
                    uniqueDepartments.add(staff.department.toUpperCase());
                }
            });
            
            const totalUniqueStaff = uniqueStaff.size;
            // Agar unique departments 0 aate hain kisi reason se, toh default 6 manenge (CSE, CE, ME, etc.)
            const totalDepartments = uniqueDepartments.size > 0 ? uniqueDepartments.size : 6;

            // Update KPI State
            setStats({
                totalStudents: totalActiveStudents,
                totalFaculty: totalUniqueStaff,
                totalDepartments: totalDepartments
            });

            // ============================================
            // 3. CLASHES LOGIC
            // ============================================
            if (clashesRes.status === 'rejected') {
                console.error("Failed to fetch Clashes API:", clashesRes.reason);
            } else {
                const clashData = clashesRes.value.data;
                let finalClashes = [];
                if (Array.isArray(clashData)) {
                    finalClashes = clashData;
                } else if (clashData && Array.isArray(clashData.data)) {
                    finalClashes = clashData.data;
                } else if (clashData && Array.isArray(clashData.clashes)) {
                    finalClashes = clashData.clashes;
                }
                
                const pendingClashes = finalClashes.filter(c => c.status === 'Pending' || !c.status);
                setClashReports(pendingClashes);
            }

            // ============================================
            // 4. DYNAMIC EVENTS LOGIC
            // ============================================
            const calendarData = eventsRes.status === 'fulfilled' ? (eventsRes.value.data?.events || eventsRes.value.data || []) : [];
            const today = new Date();
            today.setHours(0, 0, 0, 0); 

            const futureEvents = calendarData
                .filter(ev => new Date(ev.date) >= today) 
                .sort((a, b) => new Date(a.date) - new Date(b.date)) 
                .slice(0, 5); 

            setUpcomingEvents(futureEvents);

        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchDashboardData();
    }, [token, fetchDashboardData]);

    const handleResolveClash = async (reportId) => {
        if (!window.confirm("Are you sure you want to mark this clash as resolved? Make sure you have updated the timetable.")) return;

        try {
            const headers = { Authorization: `Bearer ${token}` };
            await axios.put(`${API_URL}/academic/timetable/clash/${reportId}/resolve`, {}, { headers });
            
            setClashReports(prev => prev.filter(report => report._id !== reportId));
            alert("Clash resolved successfully!");
            
        } catch (error) {
            console.error("Error resolving clash:", error);
            alert("Failed to resolve clash. Please try again.");
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Academic Dashboard" role="academic_incharge">
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '10px', color: '#0284c7' }}>
                    <Loader2 size={40} className="animate-spin" />
                    <h3>Syncing Live Campus Data...</h3>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Academic Dashboard" role="academic_incharge">
            
            {/* 1. TOP STATS SECTION */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', borderRadius: '12px', padding: '25px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 4px 6px rgba(2, 132, 199, 0.2)' }}>
                    <div>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.9 }}>Total Students</p>
                        <h2 style={{ margin: '5px 0 0 0', fontSize: '2.5rem', fontWeight: '900' }}>{stats.totalStudents}</h2>
                    </div>
                    <Users size={50} opacity={0.3} />
                </div>
                <div style={{ background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)', borderRadius: '12px', padding: '25px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 4px 6px rgba(22, 163, 74, 0.2)' }}>
                    <div>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.9 }}>Total Faculty</p>
                        <h2 style={{ margin: '5px 0 0 0', fontSize: '2.5rem', fontWeight: '900' }}>{stats.totalFaculty}</h2>
                    </div>
                    <GraduationCap size={50} opacity={0.3} />
                </div>
                <div style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', borderRadius: '12px', padding: '25px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 4px 6px rgba(139, 92, 246, 0.2)' }}>
                    <div>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.9 }}>Departments</p>
                        <h2 style={{ margin: '5px 0 0 0', fontSize: '2.5rem', fontWeight: '900' }}>{stats.totalDepartments}</h2>
                    </div>
                    <Building size={50} opacity={0.3} />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                
                {/* 2. TIMETABLE CLASH ALERTS SECTION */}
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ background: '#fef2f2', padding: '20px', borderBottom: '1px solid #fee2e2', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <AlertTriangle size={24} color="#dc2626" />
                        <h3 style={{ margin: 0, color: '#991b1b', fontSize: '1.2rem' }}>Pending Timetable Clashes</h3>
                        {clashReports.length > 0 && (
                            <span style={{ background: '#dc2626', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold', marginLeft: 'auto' }}>
                                {clashReports.length}
                            </span>
                        )}
                    </div>

                    <div style={{ padding: '20px', flex: 1, overflowY: 'auto', maxHeight: '400px' }}>
                        {clashReports.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                <CheckCircle size={48} color="#16a34a" style={{ margin: '0 auto 15px auto', opacity: 0.5 }} />
                                <h4 style={{ margin: '0 0 5px 0' }}>All Clear!</h4>
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>No timetable clashes reported by HODs.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {clashReports.map((report) => (
                                    <div key={report._id} style={{ border: '1px solid #fca5a5', borderRadius: '8px', padding: '15px', background: '#fffcfc', position: 'relative' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                            <div>
                                                <h4 style={{ margin: '0 0 4px 0', color: '#7f1d1d', fontSize: '1rem' }}>
                                                    Reported By: {report.reportedBy?.name || "HOD"}
                                                </h4>
                                                <span style={{ background: '#f87171', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                                                    Dept: {report.reportedBy?.department || "N/A"}
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Clock size={12}/> {new Date(report.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div style={{ background: 'white', border: '1px solid #fecaca', padding: '10px', borderRadius: '6px', marginBottom: '15px' }}>
                                            <p style={{ margin: '0', fontSize: '0.85rem', color: '#b91c1c', fontWeight: '600' }}>
                                                Reason: <span style={{ fontWeight: 'normal', color: '#475569' }}>{report.reason}</span>
                                            </p>
                                        </div>
                                        <button 
                                            onClick={() => handleResolveClash(report._id)}
                                            style={{ width: '100%', background: '#16a34a', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background 0.2s' }}
                                        >
                                            <CheckCircle size={16} /> Mark as Resolved
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. DYNAMIC UPCOMING ACADEMIC EVENTS SECTION */}
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ background: '#f0f9ff', padding: '20px', borderBottom: '1px solid #e0f2fe', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Calendar size={24} color="#0284c7" />
                        <h3 style={{ margin: 0, color: '#0369a1', fontSize: '1.2rem' }}>Upcoming Events</h3>
                    </div>

                    <div style={{ padding: '20px', flex: 1, overflowY: 'auto', maxHeight: '400px' }}>
                        {upcomingEvents.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                <Calendar size={48} color="#cbd5e1" style={{ margin: '0 auto 15px auto', opacity: 0.5 }} />
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>No upcoming events scheduled.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {upcomingEvents.map((event, idx) => (
                                    <div key={event._id || idx} style={{ display: 'flex', gap: '15px', borderBottom: idx !== upcomingEvents.length - 1 ? '1px solid #f1f5f9' : 'none', paddingBottom: idx !== upcomingEvents.length - 1 ? '15px' : '0' }}>
                                        <div style={{ background: '#f8fafc', border: `1px solid ${event.type === 'Holiday' ? '#fca5a5' : '#e2e8f0'}`, borderTop: `4px solid ${event.type === 'Holiday' ? '#ef4444' : '#0284c7'}`, borderRadius: '8px', padding: '10px', textAlign: 'center', minWidth: '65px', height: 'fit-content' }}>
                                            <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: '900', color: event.type === 'Holiday' ? '#ef4444' : '#0284c7' }}>
                                                {new Date(event.date).getDate()}
                                            </span>
                                            <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>
                                                {new Date(event.date).toLocaleString('default', { month: 'short' })}
                                            </span>
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '1rem' }}>{event.title}</h4>
                                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
                                                <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={12}/> {event.day}</span>
                                                <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12}/> Duration: {event.duration}</span>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: event.type === 'Holiday' ? '#ef4444' : event.type === 'Exam' ? '#d97706' : '#16a34a', background: event.type === 'Holiday' ? '#fef2f2' : event.type === 'Exam' ? '#fffbeb' : '#f0fdf4', padding: '2px 8px', borderRadius: '12px' }}>{event.type}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AcademicDashboard;
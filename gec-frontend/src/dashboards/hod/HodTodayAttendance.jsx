import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { CheckCircle, Clock, MessageSquareX, BookOpen, Users, MapPin, Filter, BookKey, UserX } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodTodayAttendance = () => {
    const { token, user } = useAuth();
    
    const [dailyLogs, setDailyLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    const [selectedSemFilter, setSelectedSemFilter] = useState("All");

    const selectedDept = user?.department === 'CECA' ? 'CECA' : user?.department || 'CE';
    const currentDate = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

    // Period ID mapped to Timings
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

    // 🌟 NAYA: Yaha Live Timetable aur Assigned Faculty dono ko fetch karke merge kiya jaa raha hai
    const fetchDailyStatus = async () => {
        try {
            setLoading(true);
            const headers = { Authorization: `Bearer ${token}` };

            const [statusRes, assignRes] = await Promise.all([
                axios.get(`http://127.0.0.1:5000/api/academic/daily-status?branch=${selectedDept}`, { headers }),
                axios.get(`http://127.0.0.1:5000/api/academic/department-assignments?branch=${selectedDept}`, { headers })
            ]);

            const allocations = assignRes.data;
            const rawLogs = statusRes.data;

            // Merging Faculty Data into Timetable
            const enrichedLogs = rawLogs.map(log => {
                // Ignore GAP / Library Periods
                if (log.subjectCode === "N/A" || log.subjectName === "N/A" || log.remark === "Other") {
                    return log;
                }

                // Find assignment for this specific subject and semester
                const assignment = allocations.find(a => 
                    String(a.semester) === String(log.semester) && 
                    a.subject?.subjectCode === log.subjectCode
                );

                if (assignment && assignment.status === 'Accepted') {
                    return {
                        ...log,
                        facultyName: assignment.faculty?.name || "Unknown Faculty",
                        facultyId: assignment.faculty?.empId || "N/A",
                        assignmentStatus: 'Accepted'
                    };
                } else if (assignment && assignment.status === 'Pending') {
                    return {
                        ...log,
                        facultyName: assignment.faculty?.name || "Unknown Faculty",
                        assignmentStatus: 'Pending'
                    };
                }

                // If Rejected or No assignment found
                return {
                    ...log,
                    facultyName: "Not Assigned",
                    facultyId: "N/A",
                    assignmentStatus: 'None'
                };
            });

            setDailyLogs(enrichedLogs);
        } catch (err) {
            console.error("Error fetching daily status:", err);
            setError("Failed to load today's class schedule.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && user) fetchDailyStatus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, user]);

    const filteredLogs = selectedSemFilter === "All" 
        ? dailyLogs 
        : dailyLogs.filter(log => String(log.semester) === String(selectedSemFilter));

    const groupedLogs = filteredLogs.reduce((acc, log) => {
        if (!acc[log.semester]) acc[log.semester] = [];
        acc[log.semester].push(log);
        return acc;
    }, {});

    const totalClasses = filteredLogs.filter(log => log.subjectCode !== "N/A").length;
    const markedClasses = filteredLogs.filter(log => log.status === 'Marked').length;
    const cancelledClasses = totalClasses > 0 ? (totalClasses - markedClasses) : 0; 

    const getAttColor = (percent) => {
        if (percent >= 75) return '#10b981'; 
        if (percent >= 60) return '#f59e0b'; 
        return '#ef4444'; 
    };

    return (
        <DashboardLayout title="Daily Class Tracker" role="hod">
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderLeft: '5px solid var(--primary)', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <p style={{ margin: '0 0 5px 0', color: '#64748b', fontSize: '0.9rem', fontWeight: 'bold' }}>Today Classes</p>
                    <h3 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-dark)' }}>{totalClasses}</h3>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderLeft: '5px solid #10b981', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <p style={{ margin: '0 0 5px 0', color: '#64748b', fontSize: '0.9rem', fontWeight: 'bold' }}>Attendance Marked</p>
                    <h3 style={{ margin: 0, fontSize: '1.8rem', color: '#10b981' }}>{markedClasses}</h3>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderLeft: '5px solid #ef4444', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <p style={{ margin: '0 0 5px 0', color: '#64748b', fontSize: '0.9rem', fontWeight: 'bold' }}>Classes Cancelled / Pending</p>
                    <h3 style={{ margin: 0, fontSize: '1.8rem', color: '#ef4444' }}>{cancelledClasses}</h3>
                </div>
            </div>

            <div className="card" style={{ border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--primary-light)', padding: '8px', borderRadius: '8px', display: 'flex' }}>
                            <BookOpen size={22} color="var(--primary)" />
                        </div>
                        <h4 style={{ margin: 0, fontSize: '1.1rem' }}>Today Class Status ({selectedDept})</h4>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '4px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <Filter size={16} color="#64748b" />
                            <select 
                                value={selectedSemFilter} 
                                onChange={(e) => setSelectedSemFilter(e.target.value)}
                                style={{ background: 'transparent', border: 'none', outline: 'none', fontWeight: 'bold', color: '#0f172a', cursor: 'pointer', fontSize: '0.9rem' }}
                            >
                                <option value="All">All Semesters</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                    <option key={sem} value={sem}>Semester {sem}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ background: '#f1f5f9', padding: '6px 15px', borderRadius: '20px', fontSize: '0.85rem', color: '#475569', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Clock size={16} /> {currentDate}
                        </div>
                    </div>
                </div>
                
                <div style={{ overflowX: 'auto' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>Loading today's schedule...</p>
                    ) : error ? (
                        <p style={{ textAlign: 'center', padding: '30px', color: '#ef4444' }}>{error}</p>
                    ) : Object.keys(groupedLogs).length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            <CheckCircle size={40} style={{ opacity: 0.2, marginBottom: '10px' }} />
                            <p>No active classes matching the criteria for today.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8fafc', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ padding: '15px', textTransform: 'uppercase', fontSize: '0.8rem' }}>Subject / Activity</th>
                                    <th style={{ padding: '15px', textTransform: 'uppercase', fontSize: '0.8rem' }}>Faculty</th>
                                    <th style={{ padding: '15px', textTransform: 'uppercase', fontSize: '0.8rem' }}>Venue & Time</th>
                                    <th style={{ padding: '15px', textTransform: 'uppercase', fontSize: '0.8rem', textAlign: 'center' }}>Live Status</th>
                                    <th style={{ padding: '15px', textTransform: 'uppercase', fontSize: '0.8rem', textAlign: 'center' }}>Attendance Stat</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.keys(groupedLogs).sort((a,b) => a - b).map(sem => (
                                    <React.Fragment key={sem}>
                                        <tr>
                                            <td colSpan="5" style={{ padding: '10px 15px', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.95rem', borderBottom: '2px solid white' }}>
                                                📚 Semester - {sem}
                                            </td>
                                        </tr>

                                        {groupedLogs[sem].map((row, idx) => {
                                            const isGapPeriod = row.subjectCode === "N/A" || row.subjectName === "N/A" || row.remark === "Other";
                                            
                                            const attendancePercent = row.totalStudents > 0 ? Math.round((row.presentStudents / row.totalStudents) * 100) : 0;
                                            const mappedTime = periodTimings[row.periodId] || `Period ${row.periodId || 'TBA'}`;

                                            return (
                                                <tr key={row._id} style={{ borderBottom: '1px solid #f1f5f9', background: isGapPeriod ? '#fafafa' : 'transparent', transition: '0.2s' }} onMouseEnter={(e)=>e.currentTarget.style.backgroundColor='#f8fafc'} onMouseLeave={(e)=>e.currentTarget.style.backgroundColor=isGapPeriod ? '#fafafa' : 'transparent'}>
                                                    
                                                    {/* SUBJECT */}
                                                    <td style={{ padding: '15px' }}>
                                                        {isGapPeriod ? (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                <BookKey size={18} color="#16a34a" />
                                                                <div>
                                                                    <div style={{ fontWeight: '700', color: '#16a34a' }}>Library / Self Study</div>
                                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>GAP Period</div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div style={{ fontWeight: '700', color: '#1e293b' }}>{row.subjectName}</div>
                                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{row.subjectCode} • {row.remark}</div>
                                                            </>
                                                        )}
                                                    </td>

                                                    {/* 🌟 NAYA: DYNAMIC FACULTY COLUMN */}
                                                    <td style={{ padding: '15px' }}>
                                                        {isGapPeriod ? (
                                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', fontWeight: 'bold' }}>Self-Monitored</span>
                                                        ) : row.assignmentStatus === 'Accepted' ? (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#e2e8f0', color: '#475569', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '0.8rem' }}>
                                                                    {row.facultyName.charAt(0)}
                                                                </div>
                                                                <div>
                                                                    <div style={{ fontWeight: '600', color: '#334155' }}>{row.facultyName}</div>
                                                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>ID: {row.facultyId}</div>
                                                                </div>
                                                            </div>
                                                        ) : row.assignmentStatus === 'Pending' ? (
                                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                <span style={{ fontWeight: '600', color: '#d97706', fontSize: '0.9rem' }}>{row.facultyName}</span>
                                                                <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: '700' }}>Waiting for Approval</span>
                                                            </div>
                                                        ) : (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#ef4444', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                                <UserX size={14} /> Not Assigned
                                                            </div>
                                                        )}
                                                    </td>

                                                    {/* VENUE & TIME */}
                                                    <td style={{ padding: '15px' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                            <span style={{ fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem' }}>
                                                                <MapPin size={14} color={isGapPeriod ? "#16a34a" : "#64748b"}/> Room {row.roomNumber || (isGapPeriod ? 'Library' : 'TBA')}
                                                            </span>
                                                            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}>
                                                                <Clock size={12} color="var(--primary)" /> {mappedTime}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* LIVE STATUS */}
                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        {isGapPeriod ? (
                                                            <span style={{ background: '#f1f5f9', color: '#64748b', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Free Period</span>
                                                        ) : row.status === "Marked" ? (
                                                            <span style={{ background: '#ecfdf5', color: '#059669', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><CheckCircle size={14} /> Marked</span>
                                                        ) : (
                                                            <span style={{ background: '#fef2f2', color: '#dc2626', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><MessageSquareX size={14} /> Pending / Not Held</span>
                                                        )}
                                                    </td>
                                                    
                                                    {/* ATTENDANCE STATS */}
                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        {isGapPeriod ? (
                                                            <span style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>--</span>
                                                        ) : row.status === "Marked" ? (
                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', color: 'var(--text-dark)' }}>
                                                                    <Users size={14} color="#64748b"/> {row.presentStudents} / {row.totalStudents}
                                                                </div>
                                                                <span style={{ background: `${getAttColor(attendancePercent)}20`, color: getAttColor(attendancePercent), padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                                                    {attendancePercent}% Present
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span style={{ color: '#cbd5e1', fontStyle: 'italic', fontSize: '0.8rem' }}>No Data</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default HodTodayAttendance;
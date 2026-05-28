import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Activity, AlertOctagon, AlertTriangle, BookOpen, Calendar, CheckCircle } from "lucide-react";

const MyAttendance = () => {
    const { token } = useAuth();
    
    const [data, setData] = useState({ overall: null, subjectWise: [], dateWise: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMyAttendance = async () => {
            try {
                const response = await axios.get("http://127.0.0.1:5000/api/attendance/my-attendance", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setData(response.data);
            } catch (err) {
                setError("Failed to fetch your attendance records.");
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchMyAttendance();
    }, [token]);

    if (loading) return <DashboardLayout title="My Attendance" role="student"><p>Loading attendance data...</p></DashboardLayout>;
    if (error) return <DashboardLayout title="My Attendance" role="student"><p style={{ color: 'red' }}>{error}</p></DashboardLayout>;

    const { overall, subjectWise, dateWise } = data;
    const hasData = overall && overall.totalClasses > 0;
    const isCritical = hasData && overall.percentage < 60;
    const isWarning = hasData && overall.percentage >= 60 && overall.percentage < 75;

    return (
        <DashboardLayout title="My Attendance" role="student">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                
                {/* Warnings based on exact University rules */}
                {isCritical && (
                    <div style={{ background: '#fef2f2', border: '2px solid #ef4444', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'flex-start', gap: '15px', boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.2)' }}>
                        <AlertOctagon size={32} color="#dc2626" style={{ marginTop: '2px' }} />
                        <div>
                            <h3 style={{ margin: 0, color: '#991b1b', fontSize: '1.3rem', fontWeight: '800' }}>CRITICAL: Medical Certificate Required</h3>
                            <p style={{ margin: '6px 0 0 0', color: '#b91c1c', fontSize: '0.95rem', lineHeight: '1.5' }}>
                                Your overall attendance is <strong>{overall.percentage}%</strong>, which is below the strictly required 60% threshold. You are currently <u>debarred from filling the examination form</u>. Please submit a valid medical certificate to the Head of Deparment(HOD) immediately.
                            </p>
                        </div>
                    </div>
                )}

                {isWarning && (
                    <div style={{ background: '#fffbeb', border: '2px solid #f59e0b', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'flex-start', gap: '15px', boxShadow: '0 4px 6px -1px rgba(245, 158, 11, 0.2)' }}>
                        <AlertTriangle size={32} color="#d97706" style={{ marginTop: '2px' }} />
                        <div>
                            <h3 style={{ margin: 0, color: '#92400e', fontSize: '1.3rem', fontWeight: '800' }}>WARNING: Form Filling Restricted</h3>
                            <p style={{ margin: '6px 0 0 0', color: '#b45309', fontSize: '0.95rem', lineHeight: '1.5' }}>
                                Your overall attendance is <strong>{overall.percentage}%</strong>. The university mandates a minimum of 75% attendance in each paper to be eligible for university examination forms.
                            </p>
                        </div>
                    </div>
                )}

                {!isCritical && !isWarning && hasData && (
                    <div style={{ background: '#f0fdf4', border: '1px solid #86efac', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <CheckCircle size={28} color="#16a34a" />
                        <div>
                            <h3 style={{ margin: 0, color: '#14532d', fontSize: '1.2rem', fontWeight: '800' }}>Attendance is on Track</h3>
                            <p style={{ margin: '4px 0 0 0', color: '#166534' }}>Your overall attendance is {overall.percentage}%. You are eligible for form filling.</p>
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Activity size={32} color="#0284c7" style={{ marginBottom: '10px' }}/>
                        <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Overall Percentage</span>
                        <span style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a' }}>{overall?.percentage || 0}%</span>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen size={32} color="#16a34a" style={{ marginBottom: '10px' }}/>
                        <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Classes Attended</span>
                        <span style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a' }}>{overall?.totalPresent || 0} <span style={{ fontSize: '1.2rem', color: '#94a3b8' }}>/ {overall?.totalClasses || 0}</span></span>
                    </div>
                </div>

                {/* Subject-Wise Table */}
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                        <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><BookOpen size={18} color="#0284c7"/> Subject-Wise Attendance</h4>
                    </div>
                    <div style={{ overflowX: 'auto', padding: '20px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ color: '#475569', borderBottom: '2px solid #e2e8f0' }}>
                                    <th style={{ padding: '12px', width: '60px' }}>Sl No.</th>
                                    <th style={{ padding: '12px' }}>Subject Name</th>
                                    <th style={{ padding: '12px', textAlign: 'center' }}>Total Classes</th>
                                    <th style={{ padding: '12px', textAlign: 'center' }}>Attended</th>
                                    <th style={{ padding: '12px', textAlign: 'center' }}>Percentage</th>
                                    <th style={{ padding: '12px', textAlign: 'center' }}>Attendance Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {subjectWise.length === 0 ? <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>No classes marked yet.</td></tr> : 
                                    subjectWise.map((sub, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{i + 1}</td>
                                            <td style={{ padding: '15px', fontWeight: '700', color: '#334155' }}>{sub.subject}</td>
                                            <td style={{ padding: '15px', textAlign: 'center', color: '#64748b' }}>{sub.total}</td>
                                            <td style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#0284c7' }}>{sub.attended}</td>
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <span style={{ fontWeight: '800', color: sub.percentage >= 75 ? '#16a34a' : '#ef4444' }}>{sub.percentage}%</span>
                                            </td>
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                {sub.percentage < 75 ? 
                                                    <span style={{ background: '#fef2f2', color: '#ef4444', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>Shortage</span> 
                                                    : <span style={{ background: '#f0fdf4', color: '#16a34a', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>Safe</span>
                                                }
                                            </td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Date-Wise Log Table */}
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                        <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><Calendar size={18} color="#0284c7"/> Date-Wise Log</h4>
                    </div>
                    <div style={{ overflowX: 'auto', padding: '20px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ color: '#475569', borderBottom: '2px solid #e2e8f0' }}>
                                    <th style={{ padding: '12px', width: '60px' }}>Sl No.</th>
                                    <th style={{ padding: '12px' }}>Date</th>
                                    <th style={{ padding: '12px' }}>Subject</th>
                                    <th style={{ padding: '12px', textAlign: 'center' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dateWise.length === 0 ? <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>No logs available.</td></tr> : 
                                    dateWise.map((log, i) => (
                                        <tr key={log._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{i + 1}</td>
                                            <td style={{ padding: '15px', fontWeight: '600', color: '#475569' }}>{new Date(log.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                            <td style={{ padding: '15px', color: '#334155' }}>{log.subject}</td>
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <span style={{ color: log.status === 'Present' ? '#16a34a' : '#ef4444', fontWeight: '700', background: log.status === 'Present' ? '#f0fdf4' : '#fef2f2', padding: '4px 12px', borderRadius: '20px', border: `1px solid ${log.status === 'Present' ? '#bbf7d0' : '#fecaca'}` }}>
                                                    {log.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default MyAttendance;
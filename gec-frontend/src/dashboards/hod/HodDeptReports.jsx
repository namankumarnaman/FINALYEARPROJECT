import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Download, Users, UserCheck, GraduationCap, Trophy, Medal } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodDeptReports = () => {
    const { token, user } = useAuth();
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(true);

    const hodDept = user?.department;
    const allowedDepts = (hodDept === 'CE' || hodDept === 'CECA') ? 'CE,CECA' : hodDept;
    const displayDeptName = (hodDept === 'CE' || hodDept === 'CECA') ? 'CE & CECA' : hodDept;

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await axios.get(`http://127.0.0.1:5000/api/academic/department-report?branch=${allowedDepts}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setReportData(res.data);
            } catch (err) {
                console.error("Failed to load reports", err);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchReport();
    }, [token, allowedDepts]);

    const handleExport = () => {
        //for print the report
        window.print();
    };

    if (loading) return <DashboardLayout title="Department Reports" role="hod"><p style={{ textAlign: 'center', padding: '50px' }}>Loading analytics...</p></DashboardLayout>;

    // Calculate Ratios safely
    const boysPercent = reportData.totalStudents > 0 ? Math.round((reportData.boysCount / reportData.totalStudents) * 100) : 0;
    const girlsPercent = reportData.totalStudents > 0 ? 100 - boysPercent : 0;

    return (
        <DashboardLayout title="Department Reports & Analytics" role="hod">

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ margin: 0, color: 'var(--text-dark)' }}>{displayDeptName} Department Overview</h3>
                <button onClick={handleExport} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <Download size={16} /> Export Report
                </button>
            </div>

            <div className="dashboard-grid" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

                {/* 🌟 LEFT COLUMN: DEMOGRAPHICS & STAFF */}
                <div className="left-col" style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* Student Demographics Card */}
                    <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
                        <div className="card-header" style={{ paddingBottom: '10px', borderBottom: 'none' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Users size={20} color="var(--primary)" /> Student Demographics</h4>
                        </div>
                        <div style={{ padding: '0 20px 20px 20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '15px' }}>
                                <div>
                                    <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-dark)', lineHeight: '1' }}>{reportData.totalStudents}</span>
                                    <span style={{ color: '#64748b', marginLeft: '8px', fontWeight: '600' }}>Total Students</span>
                                </div>
                            </div>

                            {/* Boys vs Girls Ratio Bar */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '5px' }}>
                                <span style={{ color: '#0284c7' }}>Boys ({reportData.boysCount})</span>
                                <span style={{ color: '#db2777' }}>Girls ({reportData.girlsCount})</span>
                            </div>
                            <div style={{ height: '12px', width: '100%', display: 'flex', borderRadius: '6px', overflow: 'hidden' }}>
                                <div style={{ width: `${boysPercent}%`, background: '#38bdf8', transition: 'width 1s' }}></div>
                                <div style={{ width: `${girlsPercent}%`, background: '#f472b6', transition: 'width 1s' }}></div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginTop: '5px' }}>
                                <span>{boysPercent}%</span>
                                <span>{girlsPercent}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Staff & Faculty Card */}
                    <div className="card" style={{ borderTop: '4px solid #10b981' }}>
                        <div className="card-header" style={{ paddingBottom: '10px', borderBottom: 'none' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><UserCheck size={20} color="#10b981" /> Teaching & Technical Staff</h4>
                        </div>
                        <div style={{ padding: '0 20px 20px 20px', display: 'flex', gap: '15px' }}>
                            <div style={{ flex: 1, background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '2rem', fontWeight: '800', color: '#16a34a' }}>{reportData.facultyCount}</div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#15803d' }}>Total Faculty</div>
                            </div>
                            <div style={{ flex: 1, background: '#f8fafc', border: '1px solid #e2e8f0', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '2rem', fontWeight: '800', color: '#475569' }}>{reportData.taCount}</div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Technical Assts.</div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* 🌟 RIGHT COLUMN: SEMESTER-WISE TOPPERS */}
                <div className="right-col" style={{ flex: '1 1 500px' }}>
                    <div className="card" style={{ height: '100%' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Trophy size={20} color="#f59e0b" /> Academic Leaderboard (Top 3)</h4>
                        </div>

                        <div style={{ padding: '20px', maxHeight: '600px', overflowY: 'auto' }}>
                            {Object.keys(reportData.topPerformers).length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                                    <GraduationCap size={40} style={{ opacity: 0.2, marginBottom: '10px' }} />
                                    <p>No CGPA data updated by students yet.</p>
                                </div>
                            ) : (
                                Object.keys(reportData.topPerformers).map(sem => (
                                    <div key={sem} style={{ marginBottom: '25px' }}>
                                        <h5 style={{ margin: '0 0 10px 0', color: 'var(--primary)', borderBottom: '2px solid var(--primary-light)', paddingBottom: '5px', display: 'inline-block' }}>
                                            Semester {sem}
                                        </h5>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {reportData.topPerformers[sem].map((student, index) => {
                                                // Rank Colors
                                                let badgeColor = '#b45309'; // Bronze default
                                                let badgeBg = '#fef3c7';
                                                let rankLabel = '3rd';

                                                if (index === 0) { badgeColor = '#d97706'; badgeBg = '#fef3c7'; rankLabel = '1st'; } // Gold
                                                if (index === 1) { badgeColor = '#475569'; badgeBg = '#f1f5f9'; rankLabel = '2nd'; } // Silver

                                                return (
                                                    <div key={student.regNo} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'white', border: '1px solid #e2e8f0', padding: '10px 15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>

                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            {/* Medal / Rank Icon */}
                                                            <div style={{ width: '35px', height: '35px', borderRadius: '50%', background: badgeBg, color: badgeColor, display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '0.8rem', border: `1px solid ${badgeColor}40` }}>
                                                                {index === 0 ? <Trophy size={18} /> : <Medal size={18} />}
                                                            </div>

                                                            {/* Student Details */}
                                                            <div>
                                                                <div style={{ fontWeight: '700', color: 'var(--text-dark)', fontSize: '0.95rem' }}>{student.name}</div>
                                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Reg: {student.regNo}</div>
                                                            </div>
                                                        </div>

                                                        {/* CGPA Score */}
                                                        <div style={{ textAlign: 'right' }}>
                                                            <div style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--primary)', display: 'flex', alignItems: 'baseline', gap: '3px', justifyContent: 'flex-end' }}>
                                                                {student.cgpa} <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b' }}>CGPA</span>
                                                            </div>
                                                            <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: badgeColor, textTransform: 'uppercase' }}>{rankLabel} Rank</div>
                                                        </div>

                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default HodDeptReports;
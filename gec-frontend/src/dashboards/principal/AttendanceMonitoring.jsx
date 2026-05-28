import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Search, Filter, AlertTriangle, Eye, X, Activity, BookOpen, User, Calendar, GraduationCap } from "lucide-react";

const AttendanceMonitoring = () => {
    const { token } = useAuth();
    
    const [monitoringData, setMonitoringData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [filterBranch, setFilterBranch] = useState("All");
    const [filterSemester, setFilterSemester] = useState("All");
    const [filterPercentage, setFilterPercentage] = useState("All"); // Added state for percentage filter
    const [searchTerm, setSearchTerm] = useState("");

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentDetail, setStudentDetail] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);

    const getOrdinal = (n) => {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    useEffect(() => {
        const fetchMonitoringData = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`http://127.0.0.1:5000/api/attendance/monitor`, {
                    params: { branch: filterBranch, semester: filterSemester },
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMonitoringData(response.data);
            } catch (err) {
                setError("Failed to load monitoring data.");
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchMonitoringData();
    }, [token, filterBranch, filterSemester]);

    const handleViewStudent = async (student) => {
        setSelectedStudent(student);
        setDetailLoading(true);
        try {
            const response = await axios.get(`http://127.0.0.1:5000/api/attendance/student/${student._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudentDetail(response.data);
        } catch (err) {
            console.error("Failed to load details", err);
        } finally {
            setDetailLoading(false);
        }
    };

    // Apply both search and percentage filters
    const filteredData = monitoringData.filter(s => {
        const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            s.regNo.toLowerCase().includes(searchTerm.toLowerCase());
        
        let matchPercent = true;
        if (filterPercentage === "Below 60") {
            matchPercent = s.totalClasses > 0 && s.percentage < 60;
        } else if (filterPercentage === "60 to 75") {
            matchPercent = s.totalClasses > 0 && s.percentage >= 60 && s.percentage < 75;
        } else if (filterPercentage === "Above 75") {
            matchPercent = s.totalClasses > 0 && s.percentage >= 75;
        }

        return matchSearch && matchPercent;
    });

    // Analytics Calculation
    const defaulters75 = filteredData.filter(s => s.percentage > 0 && s.percentage < 75).length;
    const critical60 = filteredData.filter(s => s.percentage > 0 && s.percentage < 60).length;

    return (
        <DashboardLayout title="Attendance Monitoring" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Filters */}
                <div style={{ display: 'flex', gap: '15px', background: 'white', padding: '15px 20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', flexWrap: 'wrap' }}>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px', flex: 1, minWidth: '150px' }}>
                        <Filter size={16} color="#64748b" />
                        <select value={filterBranch} onChange={(e) => setFilterBranch(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                            <option value="All">All Branches</option>
                            <option value="CE">CE</option>
                            <option value="EE">EE</option>
                            <option value="ECE">ECE</option>
                            <option value="ME">ME</option>
                            <option value="CSE(DS)">CSE(DS)</option>
                            <option value="CECA">CECA</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px', flex: 1, minWidth: '150px' }}>
                        <GraduationCap size={16} color="#64748b" />
                        <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                            <option value="All">All Semesters</option>
                            {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{getOrdinal(s)} Sem</option>)}
                        </select>
                    </div>

                    {/* New Percentage Filter */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px', flex: 1, minWidth: '160px' }}>
                        <Activity size={16} color="#64748b" />
                        <select value={filterPercentage} onChange={(e) => setFilterPercentage(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                            <option value="All">All Attendance %</option>
                            <option value="Below 60">Below 60% (Critical)</option>
                            <option value="60 to 75">60% to 75% (Warning)</option>
                            <option value="Above 75">75% and Above (Safe)</option>
                        </select>
                    </div>

                    <div style={{ position: 'relative', flex: 2, minWidth: '250px' }}>
                        <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                        <input type="text" placeholder="Search Student Name or Reg No..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                    </div>
                </div>

                {/* Warning Cards (Only shown if data exists) */}
                {(defaulters75 > 0 || critical60 > 0) && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                        {defaulters75 > 0 && (
                            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '15px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <AlertTriangle size={24} color="#d97706" />
                                <div>
                                    <h4 style={{ margin: 0, color: '#92400e', fontSize: '1.1rem' }}>Below 75% Attendance</h4>
                                    <p style={{ margin: '4px 0 0 0', color: '#b45309', fontWeight: '600' }}>{defaulters75} Students currently at risk for exams.</p>
                                </div>
                            </div>
                        )}
                        {critical60 > 0 && (
                            <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '15px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <Activity size={24} color="#dc2626" />
                                <div>
                                    <h4 style={{ margin: 0, color: '#991b1b', fontSize: '1.1rem' }}>Below 60% (Critical)</h4>
                                    <p style={{ margin: '4px 0 0 0', color: '#b91c1c', fontWeight: '600' }}>{critical60} Students require Medical Certificate.</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Main Data Table */}
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto', padding: '20px' }}>
                    {loading ? <p style={{ textAlign: 'center', color: '#64748b' }}>Scanning attendance records...</p> : error ? <p style={{ textAlign: 'center', color: '#ef4444' }}>{error}</p> : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8fafc', color: '#475569', borderBottom: '2px solid #e2e8f0' }}>
                                    <th style={{ padding: '15px', width: '60px' }}>Sl No.</th>
                                    <th style={{ padding: '15px' }}>Student Details</th>
                                    <th style={{ padding: '15px' }}>Branch & Sem</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Classes Attended</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Overall %</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Status</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.length === 0 ? (
                                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>No records found.</td></tr>
                                ) : (
                                    filteredData.map((student, index) => {
                                        const isCritical = student.percentage < 60 && student.totalClasses > 0;
                                        const isWarning = student.percentage >= 60 && student.percentage < 75 && student.totalClasses > 0;

                                        return (
                                            <tr key={student._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{index + 1}</td>
                                                <td style={{ padding: '15px' }}>
                                                    <div style={{ fontWeight: '700', color: '#334155' }}>{student.name}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>{student.regNo}</div>
                                                </td>
                                                <td style={{ padding: '15px' }}>
                                                    <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '600' }}>{student.branch}</span>
                                                    <div style={{ marginTop: '4px', fontSize: '0.85rem', color: '#0284c7', fontWeight: '700' }}>{getOrdinal(student.semester)} Sem</div>
                                                </td>
                                                <td style={{ padding: '15px', textAlign: 'center', color: '#64748b', fontWeight: '600' }}>
                                                    {student.attendedClasses} / {student.totalClasses}
                                                </td>
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    <span style={{ fontSize: '1.1rem', fontWeight: '800', color: isCritical ? '#dc2626' : isWarning ? '#d97706' : '#16a34a' }}>
                                                        {student.totalClasses === 0 ? 'N/A' : `${student.percentage}%`}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    {student.totalClasses === 0 ? <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No Classes</span> :
                                                        isCritical ? <span style={{ background: '#fef2f2', color: '#ef4444', padding: '4px 8px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid #fca5a5' }}>Medical Req.</span> :
                                                        isWarning ? <span style={{ background: '#fffbeb', color: '#d97706', padding: '4px 8px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid #fde68a' }}>Warning</span> :
                                                        <span style={{ background: '#f0fdf4', color: '#16a34a', padding: '4px 8px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid #86efac' }}>Eligible</span>
                                                    }
                                                </td>
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    <button onClick={() => handleViewStudent(student)} style={{ background: '#f8fafc', color: '#0284c7', border: '1px solid #cbd5e1', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                                                        <Eye size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Detail Modal */}
                {selectedStudent && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                        <div style={{ background: '#f8fafc', borderRadius: '12px', width: '95%', maxWidth: '800px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
                            <div style={{ padding: '20px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '12px 12px 0 0' }}>
                                <div>
                                    <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}><User size={20} color="#0284c7"/> {selectedStudent.name}</h3>
                                    <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>{selectedStudent.regNo} | {selectedStudent.branch} - {getOrdinal(selectedStudent.semester)} Sem</p>
                                </div>
                                <button onClick={() => setSelectedStudent(null)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer' }}><X size={20} /></button>
                            </div>

                            <div style={{ padding: '20px', overflowY: 'auto', background: 'white' }}>
                                {detailLoading ? <p style={{ textAlign: 'center' }}>Loading specific logs...</p> : (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ background: '#f1f5f9', color: '#475569' }}>
                                                <th style={{ padding: '12px' }}>Sl No.</th>
                                                <th style={{ padding: '12px' }}><Calendar size={14} style={{ marginRight: '5px', verticalAlign: 'middle' }}/> Date</th>
                                                <th style={{ padding: '12px' }}><BookOpen size={14} style={{ marginRight: '5px', verticalAlign: 'middle' }}/> Subject</th>
                                                <th style={{ padding: '12px', textAlign: 'center' }}>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {studentDetail.length === 0 ? <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>No specific logs found.</td></tr> : 
                                                studentDetail.map((log, i) => (
                                                    <tr key={log._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                                        <td style={{ padding: '12px', color: '#64748b' }}>{i + 1}</td>
                                                        <td style={{ padding: '12px', fontWeight: '600', color: '#334155' }}>{new Date(log.date).toLocaleDateString('en-IN')}</td>
                                                        <td style={{ padding: '12px', color: '#475569' }}>{log.subject}</td>
                                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                                            <span style={{ color: log.status === 'Present' ? '#16a34a' : '#ef4444', fontWeight: '700' }}>{log.status}</span>
                                                        </td>
                                                    </tr>
                                                ))
                                            }
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AttendanceMonitoring;
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Filter, AlertCircle, Loader, Info } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const InternalMarks = () => {
    const { token } = useAuth();
    
    // State for Semester Selection
    const [semester, setSemester] = useState("8");

    const [marksData, setMarksData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH MARKS FROM BACKEND
    const fetchMarks = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        setError("");

        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/marks/internal?semester=${semester}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMarksData(res.data || []);
        } catch (err) {
            console.error("Failed to fetch marks:", err);
            setError("Unable to load marks. Please try again later.");
        } finally {
            setLoading(false);
        }
    }, [semester, token]);

    useEffect(() => {
        fetchMarks();
    }, [fetchMarks]);

    const formatMark = (mark) => {
        if (mark === null || mark === undefined || mark === "" || mark === "TBA") {
            return "TBA";
        }
        return Number(mark); // Sirf tabhi Number banaye jab actual marks hon
    };

    return (
        <DashboardLayout title="Internal Marks" role="student">
            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                
                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>Internal Assessment Marks</h4>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <Filter size={16} color="#64748b" />
                        <select 
                            value={semester} 
                            onChange={(e) => setSemester(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', color: '#334155', fontWeight: '600', cursor: 'pointer' }}
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                <option key={sem} value={sem}>{sem}{sem === 1 ? 'st' : sem === 2 ? 'nd' : sem === 3 ? 'rd' : 'th'} Semester</option>
                            ))}
                        </select>
                    </div>
                </div>

                {error && (
                    <div style={{ margin: '0 20px 20px 20px', padding: '12px', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                        <AlertCircle size={18} /> {error}
                    </div>
                )}

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                                <th style={{ padding: '15px', whiteSpace: 'nowrap' }}>Subject</th>
                                <th style={{ padding: '15px', textAlign: 'center', whiteSpace: 'nowrap' }}>Mid-Term (20)</th>
                                <th style={{ padding: '15px', textAlign: 'center', whiteSpace: 'nowrap' }}>Assignments (5)</th>
                                <th style={{ padding: '15px', textAlign: 'center', whiteSpace: 'nowrap' }}>Attendance (5)</th>
                                <th style={{ padding: '15px', textAlign: 'center', whiteSpace: 'nowrap' }}>Total Obtained</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                        <Loader size={30} style={{ animation: 'spin 2s linear infinite', margin: '0 auto 10px auto', display: 'block', color: '#0284c7' }} />
                                        Fetching marks...
                                    </td>
                                </tr>
                            ) : marksData.length === 0 && !error ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontWeight: '600' }}>
                                        No internal marks uploaded for Semester {semester} yet.
                                    </td>
                                </tr>
                            ) : (
                                marksData.map((row, idx) => {
                                    // Properly formatting the marks
                                    const midTerm = formatMark(row.midTerm);
                                    const assignments = formatMark(row.assignments);
                                    const attendance = formatMark(row.attendance);
                                    const maxMarks = Number(row.max) || 30; 

                                    // Safely calculate total only using numeric values
                                    const safeMidTerm = midTerm === "TBA" ? 0 : midTerm;
                                    const safeAssign = assignments === "TBA" ? 0 : assignments;
                                    const safeAtt = attendance === "TBA" ? 0 : attendance;
                                    const totalObtained = safeMidTerm + safeAssign + safeAtt;

                                    // If any field is TBA, mark the total as pending
                                    const isPending = midTerm === "TBA" || assignments === "TBA" || attendance === "TBA";
                                    
                                    const subjectCode = row.code || row.subjectCode || row.subject?.subjectCode || "Code N/A";
                                    const subjectName = row.name || row.subject?.subjectName || row.subject || "Unknown Subject";

                                    return (
                                        <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', transition: 'background 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={{ padding: '15px', fontWeight: '700', color: '#334155' }}>
                                                {subjectName}<br/>
                                                <small style={{ color: '#64748b', fontWeight:'bold' }}>{subjectCode}</small>
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'center', color: midTerm === "TBA" ? '#ea580c' : '#475569', fontWeight: '600' }}>
                                                {midTerm}
                                            </td>
                                            <td style={{ padding: '15px', textAlign: 'center', color: assignments === "TBA" ? '#ea580c' : '#475569', fontWeight: '600' }}>
                                                {assignments}
                                            </td>
                                            <td style={{ padding: '15px', textAlign: 'center', color: attendance === "TBA" ? '#ea580c' : '#475569', fontWeight: '600' }}>
                                                {attendance}
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <div style={{ 
                                                    display: 'inline-block', 
                                                    background: isPending ? '#fef3c7' : (totalObtained >= 12 ? '#dcfce7' : '#fee2e2'), 
                                                    color: isPending ? '#b45309' : (totalObtained >= 12 ? '#16a34a' : '#ef4444'), 
                                                    padding: '6px 16px', 
                                                    borderRadius: '6px', 
                                                    fontWeight: 'bold', 
                                                    fontSize: '0.95rem', 
                                                    border: `1px solid ${isPending ? '#fde68a' : (totalObtained >= 12 ? '#bbf7d0' : '#fecaca')}` 
                                                }}>
                                                    {totalObtained} {isPending && '*'} <span style={{fontSize: '0.8rem', color: isPending ? '#d97706' : '#64748b'}}>/ {maxMarks}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Informational Note */}
                <div style={{ marginTop: '20px', padding: '15px', background: '#f8fafc', borderLeft: '4px solid #3b82f6', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1e293b', marginBottom: '8px', fontWeight: 'bold' }}>
                        <Info size={18} color="#3b82f6" /> Understanding Your Marks
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '24px', color: '#475569', fontSize: '0.9rem', lineHeight: '1.6' }}>
                        <li>Your total internal assessment is calculated out of <strong>30 marks</strong> per subject.</li>
                        {/*Added clear explanation for auto-calculated attendance */}
                        <li><strong>Attendance Marks:</strong> These are <strong>auto-calculated</strong> by the system out of 5, based on your physical presence in class as per university rules.</li>
                        <li>If you see <strong style={{ color: '#ea580c' }}>TBA</strong> (To Be Announced), it means your faculty has not yet published the marks for that specific section.</li>
                        <li>The "Total Obtained" will show an asterisk (<strong>*</strong>) until all sections (Mid-Term, Assignment, and Attendance) are fully published.</li>
                    </ul>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default InternalMarks;
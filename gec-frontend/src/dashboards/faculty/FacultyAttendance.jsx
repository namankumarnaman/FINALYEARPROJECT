import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Users, Save, CheckCircle, XCircle, AlertCircle, BookOpen, Check, Edit3, FileSpreadsheet } from "lucide-react";

const FacultyAttendance = () => {
    const { user, token } = useAuth();
    const todayDate = new Date().toISOString().split('T')[0]; // Current Date limit

    const [assignedClasses, setAssignedClasses] = useState([]); 
    const [selectedClass, setSelectedClass] = useState(""); 
    const [isEditMode, setIsEditMode] = useState(false); 
    
    const [filter, setFilter] = useState({
        branch: "", semester: "", subjectId: "", subjectName: "",
        date: todayDate
    });

    const [students, setStudents] = useState([]);
    const [attendanceData, setAttendanceData] = useState({}); 
    
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const res = await axios.get("http://127.0.0.1:5000/api/academic/my-attendance-classes", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAssignedClasses(res.data);
            } catch (err) { console.error("Failed to load classes", err); }
        };
        if (token) fetchClasses();
    }, [token]);

    const handleClassChange = (e) => {
        const classObjString = e.target.value;
        setSelectedClass(classObjString);
        if (classObjString) {
            const classObj = JSON.parse(classObjString);
            setFilter({ ...filter, branch: classObj.branch, semester: classObj.semester, subjectId: classObj.subjectId, subjectName: classObj.subjectName });
        } else {
            setFilter({ ...filter, branch: "", semester: "", subjectId: "", subjectName: "" });
        }
        setStudents([]); setStatusMessage({ type: "", text: "" }); setIsEditMode(false);
    };

    // 🌟 1. Future Date & Sunday Logic
    const handleDateChange = (e) => {
        const selectedDate = e.target.value;
        const dateObj = new Date(selectedDate);
        
        if (selectedDate > todayDate) {
            setStatusMessage({ type: "error", text: "Future dates are not allowed!" });
            setFilter({ ...filter, date: todayDate });
            setStudents([]);
            return;
        }

        if (dateObj.getDay() === 0) {
            setStatusMessage({ type: "error", text: "Sundays are Holidays! Cannot mark attendance." });
            setFilter({ ...filter, date: "" }); 
            setStudents([]); 
        } else {
            setFilter({ ...filter, date: selectedDate });
            setStudents([]); 
            setStatusMessage({ type: "", text: "" });
        }
        setIsEditMode(false);
    };

    const fetchStudents = async () => {
        if (!filter.subjectId || !filter.date) {
            setStatusMessage({ type: "error", text: "Please select Class and Date." });
            return;
        }

        setLoading(true); setStatusMessage({ type: "", text: "" });

        try {
            const studentRes = await axios.get(`http://127.0.0.1:5000/api/academic/class-students-attendance?branch=${filter.branch}&semester=${filter.semester}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const existRes = await axios.get(`http://127.0.0.1:5000/api/attendance/check-existing?subject=${filter.subjectName}&date=${filter.date}&semester=${filter.semester}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (studentRes.data.length === 0) {
                setStatusMessage({ type: "error", text: "No students found for this class." });
                setStudents([]); return;
            }

            // 🌟 SMART SORTING: Use RegNo if available, otherwise fallback to RollNo for clean alphabetical sorting
            const sortedStudents = studentRes.data.sort((a, b) => {
                const idA = (a.regNo && a.regNo !== "N/A") ? a.regNo : (a.rollNo || "");
                const idB = (b.regNo && b.regNo !== "N/A") ? b.regNo : (b.rollNo || "");
                return idA.localeCompare(idB);
            });

            setStudents(sortedStudents);
            const initialAttendance = {};

            if (existRes.data.length > 0) {
                existRes.data.forEach(record => { initialAttendance[record.student] = record.status; });
                setIsEditMode(true);
                setStatusMessage({ type: "success", text: "Record found! You can edit this attendance." });
            } else {
                sortedStudents.forEach(student => { initialAttendance[student._id] = 'Absent'; });
                setIsEditMode(false);
            }
            setAttendanceData(initialAttendance);

        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to fetch data." });
        } finally { setLoading(false); }
    };

    const markAttendance = (studentId, status) => {
        setAttendanceData(prev => ({ ...prev, [studentId]: status }));
    };

    const handleSubmit = async () => {
        const actionText = isEditMode ? "update" : "submit";
        if (!window.confirm(`Do you want to ${actionText} attendance for ${filter.subjectName}?`)) return;

        setLoading(true);
        const recordsToSubmit = students.map(student => ({
            student: student._id, subject: filter.subjectName, date: filter.date,
            status: attendanceData[student._id], semester: String(filter.semester), faculty: user?._id || user?.id
        }));

        try {
            const url = isEditMode ? "update-mark" : "mark";
            const method = isEditMode ? axios.put : axios.post;

            await method(`http://127.0.0.1:5000/api/attendance/${url}`, { attendanceRecords: recordsToSubmit }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setStatusMessage({ type: "success", text: `Attendance ${isEditMode ? 'updated' : 'recorded'} successfully!` });
            setStudents([]); setSelectedClass(""); setIsEditMode(false);
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to save attendance." });
        } finally { setLoading(false); }
    };

    // 🌟 2. DOWNLOAD FULL REPORT (Smart ID Included)
    const downloadFullReport = async () => {
        if (!filter.subjectName) {
            return setStatusMessage({ type: "error", text: "Please select a subject first to download its report." });
        }

        setLoading(true); setStatusMessage({ type: "", text: "Generating full report..." });

        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/attendance/subject-report?subject=${filter.subjectName}&branch=${filter.branch}&semester=${filter.semester}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const { students: reportStudents, attendance: reportAttendance } = res.data;

            if (reportStudents.length === 0) {
                setStatusMessage({ type: "error", text: "No data found to download." });
                return;
            }

            // Extract unique sorted dates
            const uniqueDates = [...new Set(reportAttendance.map(a => a.date))].sort();

            // Map attendance for fast lookup
            const attMap = {};
            reportAttendance.forEach(record => {
                if (!attMap[record.student]) attMap[record.student] = {};
                attMap[record.student][record.date] = record.status;
            });

            // Create Headers (Updated to ID)
            const headers = ["Sl No.", "ID (Reg/Roll)", "Student Name", ...uniqueDates, "Total Present", "Total Classes", "Attendance %"];

            // Create Rows
            const rows = reportStudents.map((s, index) => {
                let presentCount = 0;
                
                const dateCols = uniqueDates.map(date => {
                    const status = attMap[s._id] && attMap[s._id][date] ? attMap[s._id][date] : "-";
                    if (status === 'Present') presentCount++;
                    return status === 'Present' ? 'P' : (status === 'Absent' ? 'A' : '-');
                });

                const totalClasses = uniqueDates.length;
                const percentage = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0;

                // Smart ID logic for CSV
                const displayId = (s.regNo && s.regNo !== "N/A") 
                    ? (s.rollNo ? `${s.regNo} / ${s.rollNo}` : s.regNo) 
                    : s.rollNo;

                return `${index + 1},"${displayId}",${s.name},${dateCols.join(",")},${presentCount},${totalClasses},${percentage}%`;
            });

            const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `${filter.subjectName}_Full_Report.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            setStatusMessage({ type: "success", text: "Report downloaded successfully!" });
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to generate report." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout title="Mark Attendance" role="faculty">
            <style>{`
                input[type="date"] { accent-color: #003366; cursor: pointer; }
                input[type="date"]::-webkit-calendar-picker-indicator { background-color: #f1f5f9; padding: 6px; border-radius: 6px; cursor: pointer; transition: all 0.2s ease; }
                input[type="date"]::-webkit-calendar-picker-indicator:hover { background-color: #e2e8f0; transform: scale(1.05); }

                .seg-btn { padding: 8px 20px; font-weight: 700; font-size: 0.85rem; cursor: pointer; border: 1px solid #cbd5e1; transition: 0.2s; display: inline-flex; align-items: center; gap: 6px; }
                .seg-absent { border-radius: 6px 0 0 6px; border-right: none; }
                .seg-present { border-radius: 0 6px 6px 0; }
                .seg-present.active { background: #16a34a; color: white; border-color: #16a34a; }
                .seg-absent.active { background: #ef4444; color: white; border-color: #ef4444; }
                .seg-present.inactive, .seg-absent.inactive { background: #f8fafc; color: #64748b; }
            `}</style>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <div className="card-header" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <BookOpen size={24} color="#003366" />
                            <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>Attendance Setup</h4>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '15px', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
                            <div style={{ minWidth: '220px', maxWidth: '350px', flex: 1 }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#64748b', fontWeight: '700' }}>Select Subject & Class</label>
                                <select value={selectedClass} onChange={handleClassChange} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: 'white', fontSize: '0.95rem', fontWeight: '600', color: '#0f172a' }}>
                                    <option value="">-- Choose Class --</option>
                                    {assignedClasses.map((ac) => <option key={ac.id} value={JSON.stringify(ac)}>{ac.label}</option>)}
                                </select>
                            </div>

                            <div style={{ width: '150px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#64748b', fontWeight: '700' }}>Date</label>
                                <input type="date" max={todayDate} value={filter.date} onChange={handleDateChange} required style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontFamily: 'inherit', fontWeight: '600', color: '#0f172a' }} />
                            </div>

                            <button onClick={fetchStudents} disabled={loading || !filter.subjectId || !filter.date} style={{ background: '#003366', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '700', fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, height: '42px', boxShadow: '0 4px 6px rgba(0, 51, 102, 0.2)' }}>
                                {loading ? 'Wait...' : 'Fetch List'}
                            </button>
                            
                            <button onClick={downloadFullReport} disabled={loading || !filter.subjectId} style={{ background: '#f8fafc', color: '#003366', border: '1px solid #cbd5e1', padding: '10px 15px', borderRadius: '8px', fontWeight: '700', fontSize: '0.95rem', cursor: !filter.subjectId ? 'not-allowed' : 'pointer', opacity: !filter.subjectId ? 0.6 : 1, height: '42px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FileSpreadsheet size={18} /> Full Report
                            </button>
                        </div>
                    </div>
                </div>

                {statusMessage.text && (
                    <div style={{ padding: '15px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600', background: statusMessage.type === 'error' ? '#fef2f2' : '#f0fdf4', color: statusMessage.type === 'error' ? '#dc2626' : '#16a34a', border: `1px solid ${statusMessage.type === 'error' ? '#fca5a5' : '#bbf7d0'}` }}>
                        {statusMessage.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                        {statusMessage.text}
                    </div>
                )}

                {students.length > 0 && (
                    <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                        <div className="card-header" style={{ background: isEditMode ? '#fffbeb' : '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Users size={20} color={isEditMode ? "#f59e0b" : "#003366"} />
                                <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>
                                    {isEditMode ? 'Record Already Marked (Edit Mode)' : `Student List (${students.length})`}
                                </h4>
                            </div>
                            <span style={{ fontSize: '0.85rem', color: isEditMode ? '#f59e0b' : '#ef4444', fontWeight: '700', background: isEditMode ? '#fef3c7' : '#fef2f2', padding: '4px 12px', borderRadius: '20px', border: `1px solid ${isEditMode ? '#fde68a' : '#fca5a5'}` }}>
                                {isEditMode ? 'Editing Previous Data' : 'Default: All Absent'}
                            </span>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f0f9ff', color: '#003366', borderBottom: '2px solid #003366' }}>
                                        <th style={{ padding: '15px 20px', width: '60px' }}>Sl.</th>
                                        <th style={{ padding: '15px' }}>ID (Reg/Roll)</th>
                                        <th style={{ padding: '15px' }}>Student Name</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Mark Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.map((student, index) => {
                                        const isPresent = attendanceData[student._id] === 'Present';
                                        return (
                                            <tr key={student._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s', background: isPresent ? '#ffffff' : '#fef2f250' }}>
                                                <td style={{ padding: '15px 20px', fontWeight: '700', color: '#94a3b8' }}>{index + 1}</td>
                                                
                                                {/* 🌟 Smart ID Rendering Logic */}
                                                <td style={{ padding: '15px', color: '#0f172a' }}>
                                                    {student.regNo && student.regNo !== "N/A" ? (
                                                        <>
                                                            <div style={{ fontWeight: '700' }}>{student.regNo}</div>
                                                            {student.rollNo && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Roll: {student.rollNo}</div>}
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div style={{ fontWeight: '700' }}>{student.rollNo}</div>
                                                            <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 'bold', marginTop: '2px' }}>(Roll No. Mapped)</div>
                                                        </>
                                                    )}
                                                </td>

                                                <td style={{ padding: '15px', fontWeight: '700', color: '#0f172a' }}>{student.name}</td>
                                                
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    <div style={{ display: 'inline-flex', borderRadius: '6px' }}>
                                                        <button onClick={() => markAttendance(student._id, 'Absent')} className={`seg-btn seg-absent ${!isPresent ? 'active' : 'inactive'}`}>
                                                            {!isPresent && <XCircle size={14} />} Absent
                                                        </button>
                                                        <button onClick={() => markAttendance(student._id, 'Present')} className={`seg-btn seg-present ${isPresent ? 'active' : 'inactive'}`}>
                                                            {isPresent && <Check size={14} />} Present
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ padding: '20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
                            <button onClick={handleSubmit} disabled={loading} style={{ background: isEditMode ? '#f59e0b' : '#003366', color: 'white', border: 'none', padding: '14px 30px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', transition: '0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                                {isEditMode ? <Edit3 size={20} /> : <Save size={20} />}
                                {isEditMode ? "Update Today's Records" : "Submit Final Attendance"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default FacultyAttendance;
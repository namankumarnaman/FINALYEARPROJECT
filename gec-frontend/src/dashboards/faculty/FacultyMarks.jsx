import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Save, BookOpen, Users, CheckCircle, AlertCircle, Download, Edit3, Info } from "lucide-react";

const FacultyMarks = () => {
    const { token } = useAuth();
    
    const [assignedClasses, setAssignedClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState("");
    const [filter, setFilter] = useState({ branch: "", semester: "", subjectName: "", subjectCode: "" });
    
    const [studentsData, setStudentsData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [isEditMode, setIsEditMode] = useState(false);

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const res = await axios.get("http://127.0.0.1:5000/api/academic/my-attendance-classes", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAssignedClasses(res.data);
            } catch (err) {
                console.error("Failed to load classes");
            }
        };
        if (token) fetchClasses();
    }, [token]);

    const handleClassChange = (e) => {
        const val = e.target.value;
        setSelectedClass(val);
        if (val) {
            const obj = JSON.parse(val);
            setFilter({ 
                branch: obj.branch, 
                semester: obj.semester, 
                subjectName: obj.subjectName,
                subjectCode: obj.subjectCode || obj.code || "N/A" 
            });
        } else {
            setFilter({ branch: "", semester: "", subjectName: "", subjectCode: "" });
        }
        setStudentsData([]);
        setIsEditMode(false);
        setStatusMessage({ type: "", text: "" });
    };

    const handleLoadStudents = async () => {
        if (!filter.subjectName) return;
        setLoading(true); setStatusMessage({ type: "", text: "" });

        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/marks/class-list?branch=${filter.branch}&semester=${filter.semester}&subject=${filter.subjectName}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const fetchedStudents = res.data;

            // 🌟 SMART SORTING: Use RegNo if available, otherwise fallback to RollNo
            const sortedStudents = fetchedStudents.sort((a, b) => {
                const idA = (a.regNo && a.regNo !== "N/A") ? a.regNo : (a.rollNo || "");
                const idB = (b.regNo && b.regNo !== "N/A") ? b.regNo : (b.rollNo || "");
                return idA.localeCompare(idB);
            });

            const formattedData = sortedStudents.map(s => ({
                ...s,
                // Agar data null/empty hai to "" set karo, warna jo value hai wo set karo
                midTerm: (s.midTerm === null || s.midTerm === "TBA" || s.midTerm === "") ? "" : s.midTerm,
                assignment: (s.assignment === null || s.assignment === "TBA" || s.assignment === "") ? "" : s.assignment,
            }));

            setStudentsData(formattedData);
            
            if(formattedData.length === 0) {
                setStatusMessage({ type: "error", text: "No students found in this class." });
                setIsEditMode(false);
            } else {
                const hasExistingMarks = formattedData.some(s => s.midTerm !== "" || s.assignment !== "");
                setIsEditMode(hasExistingMarks);
                
                if (hasExistingMarks) {
                    setStatusMessage({ type: "success", text: "Marks already exist. You are currently in Edit Mode." });
                }
            }
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to fetch student data." });
        } finally {
            setLoading(false);
        }
    };

    const handleMarkChange = (index, field, value, maxVal) => {
        const updatedData = [...studentsData];
        
        if (value === "") {
            updatedData[index][field] = ""; 
        } else {
            let numericVal = parseInt(value, 10);
            if (!isNaN(numericVal)) {
                if (numericVal < 0) numericVal = 0;
                else if (numericVal > maxVal) numericVal = maxVal; 
                updatedData[index][field] = numericVal;
            }
        }
        setStudentsData(updatedData);
    };

    const handleSubmitMarks = async () => {
        const actionText = isEditMode ? "update" : "publish";
        const confirmMessage = `⚠️ CONFIRMATION REQUIRED\n\nAre you sure you want to ${actionText.toUpperCase()} these marks?\n\nAny blank fields will be marked as "TBA" (To Be Announced) for the students.`;
        
        if (!window.confirm(confirmMessage)) return; 
        
        setLoading(true); setStatusMessage({ type: "", text: "" });

        // Prepare data to send: Send "TBA" if field is empty
        const payloadData = studentsData.map(s => ({
            ...s,
            midTerm: s.midTerm === "" ? "TBA" : s.midTerm,
            assignment: s.assignment === "" ? "TBA" : s.assignment
        }));

        try {
            await axios.post("http://127.0.0.1:5000/api/marks/save", {
                subject: filter.subjectName,
                subjectCode: filter.subjectCode, 
                semester: String(filter.semester),
                marksData: payloadData
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setStatusMessage({ type: "success", text: `Marks successfully ${isEditMode ? 'updated' : 'published'} and are now visible to students!` });
            setIsEditMode(true); 
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to save marks." });
        } finally {
            setLoading(false);
        }
    };

    const downloadExcel = () => {
        if (studentsData.length === 0) return;
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += `Subject:,${filter.subjectName} (${filter.subjectCode})\n`;
        csvContent += `Branch:,${filter.branch}\n`;
        csvContent += `Semester:,${filter.semester}\n\n`;
        const headers = ["Sl No.", "ID (Reg/Roll)", "Student Name", "Attendance %", "Att. Marks (Max 5)", "Assignment (Max 5)", "Mid-Term (Max 20)", "Total (Max 30)"];
        csvContent += headers.join(",") + "\n";

        studentsData.forEach((student, index) => {
            const midTermVal = student.midTerm === "" ? "TBA" : Number(student.midTerm);
            const assignVal = student.assignment === "" ? "TBA" : Number(student.assignment);
            const attMarks = Number(student.autoAttendanceMarks || 0);
            
            const isPending = midTermVal === "TBA" || assignVal === "TBA";
            const total = isPending ? "TBA" : (midTermVal + assignVal + attMarks);

            // 🌟 Smart ID logic for CSV Download
            const displayId = (student.regNo && student.regNo !== "N/A") 
                ? (student.rollNo ? `${student.regNo} / ${student.rollNo}` : student.regNo) 
                : student.rollNo;

            const row = [ index + 1, `"${displayId}"`, `"${student.name}"`, `${student.attendancePercent}%`, attMarks, assignVal, midTermVal, total ];
            csvContent += row.join(",") + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `MarksReport_${filter.subjectName.replace(/\s+/g, '_')}_Sem${filter.semester}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <DashboardLayout title="Internal Assessment Entry" role="faculty">
            <style>{`
                .mark-input { width: 80px; padding: 10px; text-align: center; font-weight: 800; border-radius: 6px; border: 2px solid #cbd5e1; outline: none; font-size: 1rem; color: #0f172a; transition: 0.2s; }
                .mark-input:focus { border-color: #0284c7; box-shadow: 0 0 0 3px rgba(2,132,199,0.1); }
                .mark-input::placeholder { color: #94a3b8; font-style: italic; font-weight: 600;}
            `}</style>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', padding: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <BookOpen size={24} color="#003366" />
                        <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>Select Subject for Evaluation</h4>
                    </div>

                    <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '250px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '8px' }}>Select Class & Subject</label>
                            <select className="standard-input" value={selectedClass} onChange={handleClassChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', fontWeight: '600' }}>
                                <option value="">-- Select --</option>
                                {assignedClasses.map(ac => <option key={ac.id} value={JSON.stringify(ac)}>{ac.label}</option>)}
                            </select>
                        </div>
                        <button onClick={handleLoadStudents} disabled={loading || !filter.subjectName} style={{ background: '#003366', color: 'white', padding: '12px 30px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '0.95rem', transition: '0.2s', opacity: loading || !filter.subjectName ? 0.7 : 1 }}>
                            {loading ? 'Loading...' : 'Fetch Students'}
                        </button>
                    </div>
                </div>

                <div style={{ background: '#e0f2fe', padding: '20px', borderRadius: '8px', borderLeft: '5px solid #0284c7', display: 'flex', alignItems: 'flex-start', gap: '15px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <Info size={24} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                        <h5 style={{ margin: '0 0 10px 0', color: '#0369a1', fontSize: '1.05rem', fontWeight: '800' }}>Guidelines for Faculty</h5>
                        
                        <div style={{ color: '#0c4a6e', fontSize: '0.9rem', lineHeight: '1.6' }}>
                            <p style={{ margin: '0 0 8px 0' }}>
                                <strong>1. Pending / TBA Marks:</strong> If you haven't evaluated a specific section (e.g., Assignment), simply <strong>leave the box empty</strong>. The students will see it as "TBA" (To Be Announced).
                            </p>
                            <p style={{ margin: '0 0 8px 0' }}>
                                <strong>2. Mistake Correction:</strong> If you make a mistake, simply correct the marks and click <strong>"Update Marks"</strong>. The system will safely overwrite the old marks.
                            </p>
                        </div>
                    </div>
                </div>

                {statusMessage.text && (
                    <div style={{ padding: '15px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600', background: statusMessage.type === 'error' ? '#fef2f2' : (isEditMode ? '#fffbeb' : '#f0fdf4'), color: statusMessage.type === 'error' ? '#dc2626' : (isEditMode ? '#d97706' : '#16a34a'), border: `1px solid currentColor` }}>
                        {statusMessage.type === 'error' ? <AlertCircle size={20} /> : (isEditMode ? <Edit3 size={20} /> : <CheckCircle size={20} />)}
                        {statusMessage.text}
                    </div>
                )}

                {studentsData.length > 0 && (
                    <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                        
                        <div style={{ padding: '20px', background: isEditMode ? '#fffbeb' : '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Users size={20} color={isEditMode ? "#d97706" : "#003366"} />
                                <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>
                                    {isEditMode ? 'Edit Marks Panel' : 'Marks Entry Panel'} ({studentsData.length} Students)
                                </h4>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <button onClick={downloadExcel} style={{ background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '6px 15px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: '0.2s' }}>
                                    <Download size={16} /> Download CSV
                                </button>
                            </div>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f0f9ff', color: '#003366', borderBottom: '2px solid #003366' }}>
                                        <th style={{ padding: '15px 20px', width: '60px' }}>Sl.</th>
                                        <th style={{ padding: '15px' }}>ID (Reg/Roll)</th>
                                        <th style={{ padding: '15px' }}>Student Name</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Attendance %</th>
                                        <th style={{ padding: '15px', textAlign: 'center', background: '#e0f2fe' }}>Att. Marks (Auto) <br/><span style={{ fontSize:'0.7rem', color: '#475569' }}>Max: 5</span></th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Assignment <br/><span style={{ fontSize:'0.7rem', color: '#475569' }}>Max: 5</span></th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Mid-Term <br/><span style={{ fontSize:'0.7rem', color: '#475569' }}>Max: 20</span></th>
                                        <th style={{ padding: '15px', textAlign: 'center', background: '#f1f5f9' }}>Total <br/><span style={{ fontSize:'0.7rem', color: '#475569' }}>Max: 30</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {studentsData.map((student, idx) => {
                                        const midTermVal = student.midTerm === "" ? 0 : Number(student.midTerm);
                                        const assignVal = student.assignment === "" ? 0 : Number(student.assignment);
                                        const attMarks = Number(student.autoAttendanceMarks || 0);
                                        
                                        const isPending = student.midTerm === "" || student.assignment === "";
                                        const total = midTermVal + assignVal + attMarks;

                                        return (
                                            <tr key={student.studentId} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s', background: 'white' }}>
                                                <td style={{ padding: '15px 20px', fontWeight: 'bold', color: '#94a3b8' }}>{idx + 1}</td>
                                                
                                                {/* 🌟 Smart ID Rendering Logic */}
                                                <td style={{ padding: '15px', color: '#0f172a' }}>
                                                    {student.regNo && student.regNo !== "N/A" ? (
                                                        <>
                                                            <div style={{ fontWeight: '700', color: '#475569' }}>{student.regNo}</div>
                                                            {student.rollNo && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Roll: {student.rollNo}</div>}
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div style={{ fontWeight: '700', color: '#475569' }}>{student.rollNo}</div>
                                                            <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 'bold', marginTop: '2px' }}>(Roll No. Mapped)</div>
                                                        </>
                                                    )}
                                                </td>

                                                <td style={{ padding: '15px', fontWeight: '800', color: '#0f172a' }}>{student.name}</td>
                                                
                                                <td style={{ padding: '15px', textAlign: 'center', fontWeight: '800', color: '#0284c7' }}>
                                                    {student.attendancePercent}%
                                                </td>
                                                <td style={{ padding: '15px', textAlign: 'center', background: '#f0f9ff', fontWeight: '800', color: '#16a34a', fontSize: '1.2rem' }}>
                                                    {attMarks}
                                                </td>
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    <input type="text" className="mark-input" placeholder="TBA" value={student.assignment} onChange={(e) => handleMarkChange(idx, 'assignment', e.target.value, 5)} />
                                                </td>
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    <input type="text" className="mark-input" placeholder="TBA" value={student.midTerm} onChange={(e) => handleMarkChange(idx, 'midTerm', e.target.value, 20)} />
                                                </td>

                                                <td style={{ padding: '15px', textAlign: 'center', background: '#f8fafc', fontWeight: '900', color: isPending ? '#ea580c' : '#0f172a', fontSize: '1.2rem' }}>
                                                    {isPending ? 'Pending' : total}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ padding: '20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
                            <button onClick={handleSubmitMarks} disabled={loading} style={{ background: isEditMode ? '#d97706' : '#003366', color: 'white', border: 'none', padding: '14px 40px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.05rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', transition: '0.2s' }}>
                                {isEditMode ? <Edit3 size={20} /> : <Save size={20} />}
                                {loading ? 'Processing...' : (isEditMode ? 'Update Marks' : 'Publish Final Marks')}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default FacultyMarks;
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    BookOpen, MonitorPlay, PlusCircle, Edit, Trash2, 
    Search, X, Save, AlertCircle, Loader2, Download, UploadCloud, Plus, Info
} from "lucide-react";

const Subjects = () => {
    const { token } = useAuth();
    
    const [activeTab, setActiveTab] = useState("Subjects"); 
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");

    // --- DATA STATES ---
    const [subjects, setSubjects] = useState([]);
    const [classrooms, setClassrooms] = useState([]);

    // --- FILTER STATES ---
    const [searchTerm, setSearchTerm] = useState("");
    const [branchFilter, setBranchFilter] = useState("All");
    const [semesterFilter, setSemesterFilter] = useState("All");

    // --- MODAL STATES ---
    const [showSubjectModal, setShowSubjectModal] = useState(false);
    const [showClassroomModal, setShowClassroomModal] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // --- FORM STATES ---
    const initialSubjectState = { 
        branch: "CSE(DS)", 
        semester: "1", 
        subjectsList: [{ subjectCode: "", acronym: "", subjectName: "", credits: "" }] 
    };
    const initialClassroomState = { roomNumber: "", floor: "", status: "Active" };
    
    const [subjectForm, setSubjectForm] = useState(initialSubjectState);
    const [classroomForm, setClassroomForm] = useState(initialClassroomState);

    const API_URL = "http://127.0.0.1:5000/api/incharge";

    //  STRICT HARDCODED BRANCHES AS PER DATABASE
    const branches = ["CSE(DS)", "CE", "CECA", "EE", "ECE", "ME"];
    const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const headers = { Authorization: `Bearer ${token}` };
            if (activeTab === "Subjects") {
                const res = await axios.get(`${API_URL}/subjects`, { headers });
                setSubjects(res.data);
            } else {
                const res = await axios.get(`${API_URL}/classrooms`, { headers });
                setClassrooms(res.data);
            }
        } catch (err) {
            console.error("Fetch Error:", err);
            setError(`Failed to fetch ${activeTab}. Ensure backend is running and routes exist.`);
        } finally {
            setLoading(false);
        }
    }, [activeTab, token]);

    useEffect(() => {
        if (token) fetchData();
    }, [fetchData, token]);

    // =====================================
    //  STRICT CSV BULK UPLOAD LOGIC
    // =====================================
    const handleDownloadFormat = () => {
        const headers = ["Subject Code", "Acronym", "Subject Name", "Credits", "Branch", "Semester"];
        const csvContent = headers.join(",") + "\n";
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "GEC_Subject_Master_Format.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                setProcessing(true);
                const text = evt.target.result;
                const rows = text.split('\n').filter(r => r.trim() !== '');
                const newSubjects = [];
                
                // Start from index 1 (Skipping 1 header row only)
                for(let i = 1; i < rows.length; i++) {
                    const cols = rows[i].split(',');
                    if(cols.length >= 6 && cols[0].trim() !== "") {
                        newSubjects.push({
                            subjectCode: cols[0].trim(),
                            acronym: cols[1].trim(),
                            subjectName: cols[2].trim(),
                            credits: Number(cols[3].trim()),
                            branch: cols[4].trim(),
                            semester: cols[5].trim()
                        });
                    }
                }

                if(newSubjects.length > 0) {
                    await axios.post(`${API_URL}/subjects/bulk`, newSubjects, { headers: { Authorization: `Bearer ${token}` } });
                    alert(`Bulk upload successful! Processed ${newSubjects.length} subjects.`);
                    fetchData();
                } else {
                    alert("No valid data found below the headers in CSV.");
                }
            } catch (error) {
                alert(error.response?.data?.message || "Failed to upload. Ensure formats are correct.");
            } finally {
                setProcessing(false);
                e.target.value = null; 
            }
        };
        reader.readAsText(file);
    };

    // =====================================
    //  MULTI-ROW SUBJECT HANDLERS
    // =====================================
    const openSubjectModal = (subject = null) => {
        if (subject) {
            setEditingId(subject._id);
            setSubjectForm({
                branch: subject.branch,
                semester: subject.semester,
                subjectsList: [{
                    subjectCode: subject.subjectCode,
                    acronym: subject.acronym || "",
                    subjectName: subject.subjectName,
                    credits: subject.credits
                }]
            });
        } else {
            setEditingId(null);
            setSubjectForm(initialSubjectState);
        }
        setShowSubjectModal(true);
    };

    const addSubjectRow = () => {
        setSubjectForm({
            ...subjectForm,
            subjectsList: [...subjectForm.subjectsList, { subjectCode: "", acronym: "", subjectName: "", credits: "" }]
        });
    };

    const removeSubjectRow = (index) => {
        const newList = subjectForm.subjectsList.filter((_, i) => i !== index);
        setSubjectForm({ ...subjectForm, subjectsList: newList });
    };

    const handleSubjectRowChange = (index, field, value) => {
        const newList = [...subjectForm.subjectsList];
        newList[index][field] = value;
        setSubjectForm({ ...subjectForm, subjectsList: newList });
    };

    const handleSubjectSubmit = async (e) => {
        e.preventDefault();
        setProcessing(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };
            
            if (editingId) {
                const payload = {
                    ...subjectForm.subjectsList[0],
                    branch: subjectForm.branch,
                    semester: subjectForm.semester
                };
                await axios.put(`${API_URL}/subjects/${editingId}`, payload, { headers });
                alert("Subject updated successfully!");
            } else {
                const payload = subjectForm.subjectsList.map(sub => ({
                    ...sub,
                    credits: Number(sub.credits),
                    branch: subjectForm.branch,
                    semester: subjectForm.semester
                }));
                await axios.post(`${API_URL}/subjects/bulk`, payload, { headers });
                alert("Subjects added successfully!");
            }
            setShowSubjectModal(false);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to save subject(s). Duplicate codes might exist.");
        } finally {
            setProcessing(false);
        }
    };

    const handleDeleteSubject = async (id) => {
        if (!window.confirm("Are you sure you want to delete this subject?")) return;
        try {
            await axios.delete(`${API_URL}/subjects/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
        } catch (err) {
            alert("Failed to delete subject.");
        }
    };

    // --- CLASSROOM HANDLERS ---
    const openClassroomModal = (room = null) => {
        if (room) {
            setEditingId(room._id);
            setClassroomForm(room);
        } else {
            setEditingId(null);
            setClassroomForm(initialClassroomState);
        }
        setShowClassroomModal(true);
    };

    const handleClassroomSubmit = async (e) => {
        e.preventDefault();
        setProcessing(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };
            if (editingId) {
                await axios.put(`${API_URL}/classrooms/${editingId}`, classroomForm, { headers });
                alert("Classroom updated successfully!");
            } else {
                await axios.post(`${API_URL}/classrooms`, classroomForm, { headers });
                alert("Classroom added successfully!");
            }
            setShowClassroomModal(false);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to save classroom.");
        } finally {
            setProcessing(false);
        }
    };

    const handleDeleteClassroom = async (id) => {
        if (!window.confirm("Are you sure you want to delete this classroom?")) return;
        try {
            await axios.delete(`${API_URL}/classrooms/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
        } catch (err) {
            alert("Failed to delete classroom.");
        }
    };

    // --- FILTERS ---
    const filteredSubjects = subjects.filter(s => {
        const matchSearch = s.subjectName.toLowerCase().includes(searchTerm.toLowerCase()) || s.subjectCode.toLowerCase().includes(searchTerm.toLowerCase());
        const matchBranch = branchFilter === "All" || s.branch === branchFilter;
        const matchSem = semesterFilter === "All" || s.semester === semesterFilter;
        return matchSearch && matchBranch && matchSem;
    });
    const filteredClassrooms = classrooms
        .filter(r => r.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => {
            // First sort by floor (e.g. Ground, 1st, 2nd)
            const floorCompare = a.floor.localeCompare(b.floor, undefined, { numeric: true, sensitivity: 'base' });
            if (floorCompare !== 0) return floorCompare;
            return a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true, sensitivity: 'base' });
        });

    const TabButton = ({ id, label, icon: Icon }) => (
        <button
            onClick={() => { setActiveTab(id); setSearchTerm(""); }}
            style={{
                flex: 1, padding: '12px 20px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer',
                background: activeTab === id ? '#0f172a' : 'white',
                color: activeTab === id ? 'white' : '#64748b',
                border: 'none', borderBottom: activeTab === id ? 'none' : '2px solid #e2e8f0',
                transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                borderRadius: activeTab === id ? '8px 8px 0 0' : '0'
            }}
        >
            <Icon size={20}/> {label}
        </button>
    );

    return (
        <DashboardLayout title="Academic Master Setup" role="academic_incharge">
            
            <div style={{ display: 'flex', marginBottom: '20px', background: 'transparent' }}>
                <TabButton id="Subjects" label="Subjects Master" icon={BookOpen} />
                <TabButton id="Classrooms" label="Classroom Master" icon={MonitorPlay} />
            </div>

            {error && (
                <div style={{ padding: '12px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <AlertCircle size={20}/> {error}
                </div>
            )}

            {/*  UI NOTE FOR CSV UPLOAD */}
            {activeTab === "Subjects" && (
                <div style={{ padding: '10px 15px', background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: '500' }}>
                    <Info size={18} />
                    <span><strong>CSV Upload Rule:</strong> Download the format first. Fill your data from row 2 onwards. Do not change the header row. Columns required: Subject Code, Acronym, Subject Name, Credits, Branch, Semester. For Semester, strictly use numbers (e.g., 1, 2, 3) and NOT text like '1st' or 'Sem 1'.</span>
                </div>
            )}

            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                {/* HEADER & FILTERS */}
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {activeTab === "Subjects" ? <BookOpen size={24} color="#0284c7" /> : <MonitorPlay size={24} color="#0284c7" />}
                        {activeTab === "Subjects" ? "Subjects Directory" : "Classroom Directory"}
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {activeTab === "Subjects" && (
                            <>
                                <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}>
                                    <option value="All">All Branches</option>
                                    {branches.map(b => <option key={b} value={b}>{b}</option>)}
                                </select>
                                <select value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}>
                                    <option value="All">All Semesters</option>
                                    {semesters.map(s => <option key={s} value={s}>Sem {s}</option>)}
                                </select>
                                
                                <button onClick={handleDownloadFormat} style={{ background: 'white', color: '#0284c7', border: '1px solid #0284c7', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Download size={16} /> Download Format
                                </button>
                                <label style={{ background: '#16a34a', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <UploadCloud size={16} /> Upload CSV
                                    <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
                                </label>
                            </>
                        )}

                        <div style={{ position: 'relative', width: '220px' }}>
                            <Search size={16} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                            <input type="text" placeholder={`Search ${activeTab}...`} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '8px 10px 8px 35px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>

                        <button 
                            onClick={() => activeTab === "Subjects" ? openSubjectModal() : openClassroomModal()} 
                            style={{ background: '#0284c7', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                            <PlusCircle size={16} /> {activeTab === "Subjects" ? "Add Subject(s)" : "Add Room"}
                        </button>
                    </div>
                </div>

                {/* TABLE AREA */}
                <div style={{ overflowX: 'auto', padding: '20px' }}>
                    {loading || processing ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}><Loader2 className="animate-spin" size={30} style={{margin:'0 auto 10px auto'}}/> Processing Data...</div>
                    ) : activeTab === "Subjects" ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f1f5f9', color: '#475569', borderBottom: '2px solid #cbd5e1' }}>
                                    <th style={{ padding: '15px' }}>Sl. No.</th>
                                    <th style={{ padding: '15px' }}>Subject Code</th>
                                    <th style={{ padding: '15px' }}>Subject Name</th>
                                    <th style={{ padding: '15px' }}>Branch & Sem</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Credits</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSubjects.length === 0 ? <tr><td colSpan="6" style={{textAlign:'center', padding:'30px', color:'#94a3b8'}}>No subjects found.</td></tr> :
                                filteredSubjects.map((sub, index) => (
                                    <tr key={sub._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#64748b' }}>{index + 1}</td>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#0f172a' }}>{sub.subjectCode}</td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ fontWeight: '600', color: '#334155' }}>{sub.subjectName}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Acronym: {sub.acronym || 'N/A'}</div>
                                        </td>
                                        <td style={{ padding: '15px' }}>
                                            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>{sub.branch}</span>
                                            <span style={{ marginLeft: '10px', fontSize: '0.85rem', color: '#64748b', fontWeight:'600' }}>Sem {sub.semester}</span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'center', fontWeight: 'bold' }}>{sub.credits}</td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            <button onClick={() => openSubjectModal(sub)} style={{ background: 'transparent', border: 'none', color: '#0284c7', cursor: 'pointer', marginRight: '10px' }}><Edit size={18} /></button>
                                            <button onClick={() => handleDeleteSubject(sub._id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={18} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f1f5f9', color: '#475569', borderBottom: '2px solid #cbd5e1' }}>
                                    <th style={{ padding: '15px' }}>Sl. No.</th>
                                    <th style={{ padding: '15px' }}>Room Number</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Floor</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Status</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredClassrooms.length === 0 ? <tr><td colSpan="5" style={{textAlign:'center', padding:'30px', color:'#94a3b8'}}>No classrooms found.</td></tr> :
                                filteredClassrooms.map((room, index) => (
                                    <tr key={room._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        {/* Serial number automatically generated based on sorted order */}
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#64748b' }}>{index + 1}</td>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#0f172a', fontSize: '1.1rem' }}>{room.roomNumber}</td>
                                        <td style={{ padding: '15px', textAlign: 'center', color: '#64748b', fontWeight: '600' }}>{room.floor}</td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            <span style={{ background: room.status === 'Active' ? '#dcfce7' : '#fef3c7', color: room.status === 'Active' ? '#16a34a' : '#d97706', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                {room.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            <button onClick={() => openClassroomModal(room)} style={{ background: 'transparent', border: 'none', color: '#0284c7', cursor: 'pointer', marginRight: '10px' }}><Edit size={18} /></button>
                                            <button onClick={() => handleDeleteClassroom(room._id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={18} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* ========================================== */}
            {/*  TABLE-BASED DYNAMIC SUBJECT MODAL */}
            {/* ========================================== */}
            {showSubjectModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '900px', borderRadius: '12px', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ background: '#f8fafc', padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
                                <BookOpen size={20} color="#0284c7"/> {editingId ? "Edit Subject" : "Add Subjects for Semester"}
                            </h3>
                            <button onClick={() => setShowSubjectModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#64748b"/></button>
                        </div>
                        
                        <form onSubmit={handleSubjectSubmit} style={{ display: 'flex', flexDirection: 'column', maxHeight: '75vh' }}>
                            
                            <div style={{ padding: '20px', background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '20px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Target Branch*</label>
                                    <select disabled={editingId} value={subjectForm.branch} onChange={e=>setSubjectForm({...subjectForm, branch: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', background: editingId ? '#e2e8f0' : 'white' }}>
                                        {branches.map(b => <option key={b} value={b}>{b}</option>)}
                                    </select>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Target Semester*</label>
                                    <select disabled={editingId} value={subjectForm.semester} onChange={e=>setSubjectForm({...subjectForm, semester: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', background: editingId ? '#e2e8f0' : 'white' }}>
                                        {semesters.map(s => <option key={s} value={s}>Sem {s}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ color: '#475569', borderBottom: '2px solid #cbd5e1' }}>
                                            <th style={{ padding: '10px 5px', width: '20%' }}>Subject Code*</th>
                                            <th style={{ padding: '10px 5px', width: '40%' }}>Full Subject Name*</th>
                                            <th style={{ padding: '10px 5px', width: '20%' }}>Acronym</th>
                                            <th style={{ padding: '10px 5px', width: '12%' }}>Credits*</th>
                                            {!editingId && <th style={{ padding: '10px 5px', width: '8%', textAlign: 'center' }}></th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {subjectForm.subjectsList.map((sub, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px dashed #e2e8f0' }}>
                                                <td style={{ padding: '10px 5px' }}>
                                                    <input type="text" required value={sub.subjectCode} onChange={(e) => handleSubjectRowChange(idx, 'subjectCode', e.target.value)} placeholder="e.g. CS-101" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }} />
                                                </td>
                                                <td style={{ padding: '10px 5px' }}>
                                                    <input type="text" required value={sub.subjectName} onChange={(e) => handleSubjectRowChange(idx, 'subjectName', e.target.value)} placeholder="Full Name" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }} />
                                                </td>
                                                <td style={{ padding: '10px 5px' }}>
                                                    <input type="text" value={sub.acronym} onChange={(e) => handleSubjectRowChange(idx, 'acronym', e.target.value)} placeholder="Acronym" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }} />
                                                </td>
                                                <td style={{ padding: '10px 5px' }}>
                                                    <input type="number" required min="1" max="10" value={sub.credits} onChange={(e) => handleSubjectRowChange(idx, 'credits', e.target.value)} placeholder="Credits" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }} />
                                                </td>
                                                {!editingId && subjectForm.subjectsList.length > 1 && (
                                                    <td style={{ padding: '10px 5px', textAlign: 'center' }}>
                                                        <button type="button" onClick={() => removeSubjectRow(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                                                            <X size={20} />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {!editingId && (
                                    <button type="button" onClick={addSubjectRow} style={{ background: '#e0f2fe', color: '#0284c7', border: '1px dashed #0284c7', padding: '10px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px' }}>
                                        <Plus size={18} /> Add Another Row
                                    </button>
                                )}
                            </div>

                            <div style={{ borderTop: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" onClick={() => setShowSubjectModal(false)} style={{ padding: '10px 20px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={processing} style={{ padding: '10px 20px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {processing ? <Loader2 size={18} className="animate-spin"/> : <Save size={18}/>} {editingId ? "Update Subject" : "Save All Subjects"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================== */}
            {/* CLASSROOM MODAL */}
            {/* ========================================== */}
            {showClassroomModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '500px', borderRadius: '12px', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ background: '#f8fafc', padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
                                <MonitorPlay size={20} color="#0284c7"/> {editingId ? "Edit Classroom" : "Add New Room"}
                            </h3>
                            <button onClick={() => setShowClassroomModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#64748b"/></button>
                        </div>
                        <form onSubmit={handleClassroomSubmit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div style={{ flex: 2 }}>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Room Number*</label>
                                    <input type="text" required value={classroomForm.roomNumber} onChange={e=>setClassroomForm({...classroomForm, roomNumber: e.target.value})} placeholder="e.g. LH-101" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Floor*</label>
                                    <input type="text" required value={classroomForm.floor} onChange={e=>setClassroomForm({...classroomForm, floor: e.target.value})} placeholder="e.g. Ground" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                                </div>
                            </div>
                            
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Current Status*</label>
                                <div style={{ display: 'flex', gap: '10px', padding: '10px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontWeight: '600', color: '#16a34a' }}>
                                        <input type="radio" name="status" value="Active" checked={classroomForm.status === 'Active'} onChange={e=>setClassroomForm({...classroomForm, status: e.target.value})} />
                                        Active
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontWeight: '600', color: '#d97706', marginLeft: '20px' }}>
                                        <input type="radio" name="status" value="Maintenance" checked={classroomForm.status === 'Maintenance'} onChange={e=>setClassroomForm({...classroomForm, status: e.target.value})} />
                                        Maintenance
                                    </label>
                                </div>
                            </div>
                            <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '10px', paddingTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                <button type="button" onClick={() => setShowClassroomModal(false)} style={{ padding: '10px 20px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={processing} style={{ padding: '10px 20px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {processing ? <Loader2 size={18} className="animate-spin"/> : <Save size={18}/>} {editingId ? "Update" : "Save Room"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default Subjects;
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    BookOpen, UploadCloud, FileText, Trash2, Loader2, CheckCircle, AlertCircle, Eye
} from "lucide-react";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

const branches = ["CSE(DS)", "CE", "CECA", "EE", "ECE", "ME"];
const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

const ManageSyllabus = () => {
    const { token } = useAuth();
    
    const [syllabi, setSyllabi] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    
    // Form States
    const [selectedBranch, setSelectedBranch] = useState(branches[0]);
    const [selectedSemester, setSelectedSemester] = useState(semesters[0]);
    const [pdfFile, setPdfFile] = useState(null);
    
    // Feedback States
    const [message, setMessage] = useState({ text: "", type: "" });

    // Fetch existing syllabi
    const fetchSyllabi = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_URL}/incharge/syllabus`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSyllabi(res.data || []);
        } catch (error) {
            console.error("Error fetching syllabi:", error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchSyllabi();
    }, [token, fetchSyllabi]);

    // Handle File Selection
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.type !== "application/pdf") {
                setMessage({ text: "Only PDF files are allowed.", type: "error" });
                return;
            }
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                setMessage({ text: "File size must be less than 10MB.", type: "error" });
                return;
            }
            setPdfFile(file);
            setMessage({ text: "", type: "" });
        }
    };

    // Handle Upload
    const handleUpload = async (e) => {
        e.preventDefault();
        if (!pdfFile) {
            setMessage({ text: "Please select a PDF file first.", type: "error" });
            return;
        }

        setUploading(true);
        setMessage({ text: "", type: "" });

        const formData = new FormData();
        formData.append("branch", selectedBranch);
        formData.append("semester", selectedSemester);
        formData.append("syllabusPdf", pdfFile); // Ensure backend expects this field name

        try {
            // FIXED: Pointing to /incharge/syllabus/upload
            await axios.post(`${API_URL}/incharge/syllabus/upload`, formData, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}` 
                }
            });

            setMessage({ text: "Syllabus uploaded successfully!", type: "success" });
            setPdfFile(null); // Reset file
            
            // Refresh list
            fetchSyllabi();
            
            setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        } catch (error) {
            setMessage({ text: error.response?.data?.message || "Failed to upload syllabus.", type: "error" });
        } finally {
            setUploading(false);
        }
    };

    // Handle Delete
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this syllabus? It will be removed for all students and faculty.")) return;

        try {
            // FIXED: Pointing to /incharge/syllabus
            await axios.delete(`${API_URL}/incharge/syllabus/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage({ text: "Syllabus deleted successfully.", type: "success" });
            fetchSyllabi();
            setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        } catch (error) {
            setMessage({ text: "Failed to delete syllabus.", type: "error" });
        }
    };

    return (
        <DashboardLayout title="Manage Branch Syllabi" role="academic_incharge">
            
            {message.text && (
                <div style={{ padding: '12px', background: message.type === 'success' ? '#dcfce7' : '#fef2f2', color: message.type === 'success' ? '#16a34a' : '#dc2626', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    {message.type === 'success' ? <CheckCircle size={20}/> : <AlertCircle size={20}/>} 
                    {message.text}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '25px', alignItems: 'start' }}>
                
                {/* 1. UPLOAD FORM SECTION */}
                <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ margin: '0 0 20px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <UploadCloud size={24} color="#0284c7" /> Upload New Syllabus
                    </h3>

                    <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155' }}>Select Branch *</label>
                            <select 
                                value={selectedBranch} 
                                onChange={(e) => setSelectedBranch(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', fontSize: '1rem' }}
                            >
                                {branches.map(b => <option key={b} value={b}>{b}</option>)}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155' }}>Select Semester *</label>
                            <select 
                                value={selectedSemester} 
                                onChange={(e) => setSelectedSemester(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', fontSize: '1rem' }}
                            >
                                {semesters.map(s => <option key={s} value={s}>Semester {s}</option>)}
                            </select>
                        </div>

                        {/* File Upload Box */}
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155' }}>Upload PDF File *</label>
                            <div style={{ border: '2px dashed #94a3b8', padding: '25px', borderRadius: '12px', textAlign: 'center', background: '#f8fafc', cursor: 'pointer', position: 'relative' }}>
                                <input 
                                    type="file" 
                                    accept="application/pdf"
                                    onChange={handleFileChange}
                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                                />
                                <FileText size={40} color="#64748b" style={{ margin: '0 auto 10px auto' }} />
                                {pdfFile ? (
                                    <p style={{ margin: 0, color: '#16a34a', fontWeight: 'bold' }}>✓ {pdfFile.name}</p>
                                ) : (
                                    <>
                                        <p style={{ margin: 0, color: '#334155', fontWeight: 'bold' }}>Click or Drag PDF here</p>
                                        <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>Max size: 10MB</p>
                                    </>
                                )}
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={uploading}
                            style={{ 
                                background: uploading ? '#cbd5e1' : '#0284c7', 
                                color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', 
                                cursor: uploading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '1rem', marginTop: '10px', transition: '0.2s'
                            }}
                        >
                            {uploading ? <Loader2 size={20} className="animate-spin" /> : <UploadCloud size={20} />} 
                            {uploading ? "Uploading to Cloudinary..." : "Publish Syllabus"}
                        </button>

                    </form>
                </div>

                {/* 2. UPLOADED SYLLABI LIST */}
                <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ margin: '0 0 20px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <BookOpen size={24} color="#8b5cf6" /> Published Syllabi
                    </h3>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            <Loader2 size={30} className="animate-spin" style={{ margin: '0 auto 10px auto' }}/>
                            <p>Loading database...</p>
                        </div>
                    ) : syllabi.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                            <FileText size={40} color="#94a3b8" style={{ margin: '0 auto 10px auto', opacity: 0.5 }}/>
                            <p style={{ margin: 0, color: '#64748b', fontWeight: 'bold' }}>No syllabi uploaded yet.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto', paddingRight: '5px' }}>
                            {syllabi.map((syl) => (
                                <div key={syl._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#f8fafc', transition: '0.2s' }}>
                                    
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                                            <span style={{ background: '#e0f2fe', color: '#0284c7', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                {syl.branch}
                                            </span>
                                            <span style={{ background: '#ede9fe', color: '#7c3aed', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                Sem {syl.semester}
                                            </span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                                            Uploaded on: {new Date(syl.createdAt).toLocaleDateString('en-IN')}
                                        </p>
                                    </div>

                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        {/* View Button */}
                                        <a 
                                            href={syl.fileUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            style={{ background: '#f1f5f9', color: '#334155', padding: '8px', borderRadius: '6px', display: 'flex', alignItems: 'center', transition: '0.2s', textDecoration: 'none' }}
                                        >
                                            <Eye size={18} />
                                        </a>

                                        {/* Delete Button */}
                                        <button 
                                            onClick={() => handleDelete(syl._id)}
                                            style={{ background: '#fef2f2', color: '#dc2626', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: '0.2s' }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>

                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </DashboardLayout>
    );
};

export default ManageSyllabus;
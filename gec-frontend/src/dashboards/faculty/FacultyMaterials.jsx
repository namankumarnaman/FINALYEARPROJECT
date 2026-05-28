import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { UploadCloud, FileText, Trash2, AlertCircle, CheckCircle, BookOpen, Eye, FileUp } from "lucide-react";

const FacultyMaterials = () => {
    const { token } = useAuth();
    
    const [assignedClasses, setAssignedClasses] = useState([]);
    const [materials, setMaterials] = useState([]);
    
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

    const [uploadData, setUploadData] = useState({
        classId: "", 
        documentType: "Notes", // 👈 Added documentType
        title: "",
        description: "",
        file: null
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const classRes = await axios.get("http://127.0.0.1:5000/api/academic/my-attendance-classes", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAssignedClasses(classRes.data);

                const matRes = await axios.get("http://127.0.0.1:5000/api/materials/my-uploaded", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMaterials(matRes.data);
            } catch (err) {
                console.error("Failed to load initial data", err);
            } finally {
                setFetching(false);
            }
        };
        if (token) fetchData();
    }, [token]);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        if (selectedFile.type !== "application/pdf") {
            setStatusMessage({ type: "error", text: "Only PDF files are allowed!" });
            e.target.value = null; 
            setUploadData({ ...uploadData, file: null });
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setStatusMessage({ type: "error", text: "File size exceeds 5MB limit!" });
            e.target.value = null; 
            setUploadData({ ...uploadData, file: null });
            return;
        }

        setStatusMessage({ type: "", text: "" });
        setUploadData({ ...uploadData, file: selectedFile });
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        
        if (!uploadData.file) {
            return setStatusMessage({ type: "error", text: "Please select a valid PDF file." });
        }

        setLoading(true);
        setStatusMessage({ type: "", text: "" });

        const formData = new FormData();
        formData.append('classData', uploadData.classId); 
        formData.append('documentType', uploadData.documentType);
        formData.append('title', uploadData.title);
        formData.append('description', uploadData.description);
        formData.append('file', uploadData.file);

        try {
            const res = await axios.post("http://127.0.0.1:5000/api/materials/upload", formData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setStatusMessage({ type: "success", text: "Study material uploaded successfully!" });
            
            // Keep class and documentType selected
            setUploadData({ classId: uploadData.classId, documentType: uploadData.documentType, title: "", description: "", file: null });
            document.getElementById('pdf-upload').value = ""; 

            setMaterials([res.data.material, ...materials]);
        } catch (err) {
            setStatusMessage({ type: "error", text: "Failed to upload material. Try again." });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this study material? Students will no longer see it.")) return;

        try {
            await axios.delete(`http://127.0.0.1:5000/api/materials/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMaterials(materials.filter(m => m._id !== id));
            setStatusMessage({ type: "success", text: "Material deleted successfully." });
        } catch (err) {
            alert("Failed to delete material.");
        }
    };

    return (
        <DashboardLayout title="Study Materials Hub" role="faculty">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div className="card" style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <FileUp size={24} color="#0284c7" />
                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem' }}>Upload New Study Material</h4>
                    </div>

                    {statusMessage.text && (
                        <div style={{ padding: '12px 15px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600', marginBottom: '20px', background: statusMessage.type === 'error' ? '#fef2f2' : '#f0fdf4', color: statusMessage.type === 'error' ? '#dc2626' : '#16a34a', border: `1px solid currentColor` }}>
                            {statusMessage.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                            {statusMessage.text}
                        </div>
                    )}

                    <form onSubmit={handleUpload} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontWeight: '700', color: '#475569', fontSize: '0.9rem', marginBottom: '5px', display: 'block' }}>Select Target Class & Subject *</label>
                                <select required value={uploadData.classId} onChange={e => setUploadData({...uploadData, classId: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}>
                                    <option value="">-- Choose Class --</option>
                                    {assignedClasses.map(ac => <option key={ac.id} value={ac.id}>{ac.label}</option>)}
                                </select>
                            </div>
                            {/* NAYA DROPDOWN YAHAN HAI 👇 */}
                            <div style={{ flex: 1 }}>
                                <label style={{ fontWeight: '700', color: '#475569', fontSize: '0.9rem', marginBottom: '5px', display: 'block' }}>Document Type *</label>
                                <select required value={uploadData.documentType} onChange={e => setUploadData({...uploadData, documentType: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}>
                                    <option value="Notes">Subject Notes</option>
                                    <option value="Mid-Term PYQ">Mid-Term PYQ</option>
                                    <option value="End-Term PYQ">End-Term PYQ</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ fontWeight: '700', color: '#475569', fontSize: '0.9rem', marginBottom: '5px', display: 'block' }}>Document Title *</label>
                            <input type="text" placeholder="e.g., Chapter 1: Introduction to Data Structures" required value={uploadData.title} onChange={e => setUploadData({...uploadData, title: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>

                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ fontWeight: '700', color: '#475569', fontSize: '0.9rem', marginBottom: '5px', display: 'block' }}>Short Description (Optional)</label>
                            <textarea rows="2" placeholder="What is this document about?" value={uploadData.description} onChange={e => setUploadData({...uploadData, description: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}></textarea>
                        </div>

                        <div style={{ gridColumn: '1 / -1', background: '#f8fafc', padding: '25px', borderRadius: '8px', border: '2px dashed #94a3b8', textAlign: 'center', transition: '0.2s' }}>
                            <input type="file" id="pdf-upload" accept="application/pdf" required onChange={handleFileChange} style={{ display: 'none' }} />
                            <label htmlFor="pdf-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                <UploadCloud size={40} color={uploadData.file ? "#16a34a" : "#0284c7"} />
                                <div>
                                    <span style={{ fontWeight: '800', color: '#0f172a', fontSize: '1.05rem' }}>
                                        {uploadData.file ? uploadData.file.name : "Click to select a PDF File"}
                                    </span>
                                    <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>Max Size: 5MB | Only .pdf files allowed</p>
                                </div>
                            </label>
                        </div>

                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                            <button type="submit" disabled={loading} style={{ background: '#0284c7', color: 'white', padding: '12px 30px', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 6px rgba(2, 132, 199, 0.2)' }}>
                                {loading ? 'Uploading...' : 'Publish Material'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="card" style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <BookOpen size={24} color="#0f172a" />
                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem' }}>Your Uploaded Materials</h4>
                    </div>

                    {fetching ? (
                        <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>Loading history...</p>
                    ) : materials.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '30px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                            <FileText size={40} color="#cbd5e1" style={{ marginBottom: '10px' }} />
                            <p style={{ margin: 0, color: '#64748b' }}>You haven't uploaded any study materials yet.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                            {materials.map(mat => (
                                <div key={mat._id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '15px', background: '#f8fafc', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                                            <h5 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '1.05rem', lineHeight: '1.3' }}>{mat.title}</h5>
                                            {/* Tag ko dynamic banaya 👇 */}
                                            <span style={{ background: mat.documentType === 'Notes' ? '#e0f2fe' : '#fef3c7', color: mat.documentType === 'Notes' ? '#0284c7' : '#d97706', padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                                                {mat.documentType || 'Notes'}
                                            </span>
                                        </div>
                                        <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>
                                            {mat.subjectName} ({mat.branch} - Sem {mat.semester})
                                        </p>
                                        {mat.description && <p style={{ margin: '0 0 15px 0', fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>"{mat.description}"</p>}
                                    </div>
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                            {new Date(mat.createdAt).toLocaleDateString()}
                                        </div>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <a href={`http://127.0.0.1:5000${mat.fileUrl}`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'white', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold', color: '#0f172a', textDecoration: 'none' }}>
                                                <Eye size={14} /> View
                                            </a>
                                            <button onClick={() => handleDelete(mat._id)} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}>
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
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

export default FacultyMaterials;
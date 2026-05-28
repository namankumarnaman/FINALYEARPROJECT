import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { FileText, Download, BookOpen, FileQuestion, Calendar } from "lucide-react";

const StudyMaterials = () => {
    const { token, user } = useAuth();
    const [pyqTab, setPyqTab] = useState("midterm");
    const [loading, setLoading] = useState(true);

    // Dynamic States for Data
    const [notesData, setNotesData] = useState([]);
    const [pyqMidTerm, setPyqMidTerm] = useState([]);
    const [pyqEndTerm, setPyqEndTerm] = useState([]);

    useEffect(() => {
        const fetchStudentMaterials = async () => {
            try {

                const branch = user?.department || user?.branch || "";
                const semester = user?.semester || "";

                const res = await axios.get("http://127.0.0.1:5000/api/materials/student-materials", {
                    headers: { Authorization: `Bearer ${token}` },
                    params: { branch, semester } 
                });

                const allMaterials = res.data;

                // Categories separate
                setNotesData(allMaterials.filter(m => m.documentType === 'Notes' || !m.documentType));
                setPyqMidTerm(allMaterials.filter(m => m.documentType === 'Mid-Term PYQ'));
                setPyqEndTerm(allMaterials.filter(m => m.documentType === 'End-Term PYQ'));

            } catch (error) {
                console.error("Failed to load materials", error);
            } finally {
                setLoading(false);
            }
        };

        if (token && user) fetchStudentMaterials();
    }, [token, user]);

    return (
        <DashboardLayout title="Study Materials & PYQs" role="student">
            <div className="dashboard-grid">
                
                {/* LEFT COLUMN: Subject Notes */}
                <div className="left-col" style={{ flex: '1' }}>
                    <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: '#1e293b' }}>
                                <BookOpen size={20} color="#0284c7" /> Subject-wise Notes
                            </h4>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {loading ? <p style={{ color: '#64748b' }}>Fetching Notes...</p> : notesData.length === 0 ? <p style={{ color: '#94a3b8' }}>No Notes uploaded for your class yet.</p> : 
                            notesData.map((doc, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', transition: '0.3s' }} onMouseEnter={(e)=>e.currentTarget.style.borderColor='#bae6fd'} onMouseLeave={(e)=>e.currentTarget.style.borderColor='#e2e8f0'}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <div style={{ padding: '12px', background: '#e0f2fe', color: '#0284c7', borderRadius: '8px' }}>
                                            <FileText size={22} />
                                        </div>
                                        <div>
                                            <strong style={{ color: '#334155', fontSize: '1rem' }}>{doc.subjectName}</strong><br/>
                                            <span style={{ color: '#475569', fontSize: '0.85rem', fontWeight: '600' }}>{doc.title}</span><br/>
                                            {/* '• PDF Document' HATA DIYA GAYA HAI 👇 */}
                                            <small style={{ color: '#94a3b8', fontWeight: '500' }}>Uploaded by {doc.faculty?.name || 'Faculty'}</small>
                                        </div>
                                    </div>
                                    <a href={`http://127.0.0.1:5000${doc.fileUrl}`} target="_blank" rel="noreferrer" style={{ background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0284c7', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', textDecoration: 'none', transition: '0.2s' }}>
                                        <Download size={16} /> <span className="hide-on-mobile">Download</span>
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Previous Year Questions (PYQ) */}
                <div className="right-col" style={{ flex: '1' }}>
                    <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: '#1e293b' }}>
                                <FileQuestion size={20} color="#f59e0b" /> Previous Year Questions (PYQ)
                            </h4>
                        </div>

                        {/* Modern Tabs for Mid-Term / End-Term */}
                        <div style={{ display: 'flex', background: '#f1f5f9', padding: '5px', borderRadius: '8px', marginBottom: '20px' }}>
                            <button 
                                onClick={() => setPyqTab("midterm")}
                                style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', transition: '0.3s', background: pyqTab === "midterm" ? 'white' : 'transparent', color: pyqTab === "midterm" ? '#0284c7' : '#64748b', boxShadow: pyqTab === "midterm" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
                            >
                                Mid-Term Papers
                            </button>
                            <button 
                                onClick={() => setPyqTab("endterm")}
                                style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', transition: '0.3s', background: pyqTab === "endterm" ? 'white' : 'transparent', color: pyqTab === "endterm" ? '#f59e0b' : '#64748b', boxShadow: pyqTab === "endterm" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
                            >
                                End-Term Papers
                            </button>
                        </div>

                        {/* Render the Active Tab Data */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {loading ? <p style={{ color: '#64748b' }}>Fetching Papers...</p> : 
                            (pyqTab === "midterm" ? pyqMidTerm : pyqEndTerm).length === 0 ? <p style={{ color: '#94a3b8' }}>No {pyqTab === 'midterm' ? 'Mid-Term' : 'End-Term'} papers found.</p> :
                            (pyqTab === "midterm" ? pyqMidTerm : pyqEndTerm).map((paper, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', borderLeft: pyqTab === "midterm" ? '4px solid #0ea5e9' : '4px solid #f59e0b' }}>
                                    <div>
                                        <strong style={{ color: '#334155', fontSize: '0.95rem', display: 'block', marginBottom: '4px' }}>{paper.subjectName}</strong>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', background: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: '12px', fontWeight: '600' }}>
                                            <Calendar size={12} /> {paper.title}
                                        </span>
                                    </div>
                                    <a href={`http://127.0.0.1:5000${paper.fileUrl}`} target="_blank" rel="noreferrer" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', padding: '8px', borderRadius: '50%', cursor: 'pointer', transition: '0.2s', display: 'flex', textDecoration: 'none' }} title="Download PDF" onMouseEnter={(e)=>{e.currentTarget.style.color='#0284c7'; e.currentTarget.style.borderColor='#bae6fd'}} onMouseLeave={(e)=>{e.currentTarget.style.color='#475569'; e.currentTarget.style.borderColor='#e2e8f0'}}>
                                        <Download size={18} />
                                    </a>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default StudyMaterials;
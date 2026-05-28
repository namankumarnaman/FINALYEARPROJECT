import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    FileUp, Send, Trash2, AlertCircle, Loader2, CheckCircle, Calendar, Users, BookOpen
} from "lucide-react";

// --- STATIC DATA MOVED OUTSIDE FOR OPTIMIZATION ---
const API_URL = "http://127.0.0.1:5000/api/notice";

const categories = ["Notice", "Tender", "Placement", "Award", "Meeting", "News", "Circular"];

const audienceOptions = [
    "All Students",
    "All Faculty",
    "All Campus",
    "Students Only",
    "Faculty Only",
    "HODs Only",
    "Public"
];

const departments = ["Global", "CSE(DS)", "CE", "CECA", "EE", "ECE", "ME", "Applied Science"];

const AcademicNotice = () => {
    const { token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // --- FORM STATES ---
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "Notice",
        audience: "All Students",
        department: "Global",
        isNewBadge: false
    });
    const [pdfFile, setPdfFile] = useState(null);
    const [pdfName, setPdfName] = useState("");

    // --- NOTICES LIST ---
    const [publishedNotices, setPublishedNotices] = useState([]);
    const [loadingNotices, setLoadingNotices] = useState(false);

    // Fetch published notices by this incharge
    const fetchPublishedNotices = useCallback(async () => {
        setLoadingNotices(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const res = await axios.get(`${API_URL}/all`, { headers });
            setPublishedNotices(res.data || []);
        } catch (err) {
            console.error("Error fetching notices:", err);
        } finally {
            setLoadingNotices(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchPublishedNotices();
    }, [token, fetchPublishedNotices]);

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    // Handle file selection
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type === "application/pdf") {
                setPdfFile(file);
                setPdfName(file.name);
            } else {
                setError("Only PDF files are allowed");
                setTimeout(() => setError(""), 3000);
            }
        }
    };

    // Publish notice
    const handlePublish = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim() || !formData.description.trim()) {
            setError("Please fill in title and description");
            setTimeout(() => setError(""), 3000);
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const headers = { Authorization: `Bearer ${token}` };
            const submitData = new FormData();
            
            submitData.append("title", formData.title);
            submitData.append("description", formData.description);
            submitData.append("category", formData.category);
            submitData.append("audience", formData.audience);
            submitData.append("department", formData.department);
            submitData.append("issuedByRole", "Academic_Incharge");
            submitData.append("isNewBadge", formData.isNewBadge);
            
            if (pdfFile) {
                submitData.append("pdfFile", pdfFile);
            }

            // SOLUTION: Yahan se 'const response =' hata diya gaya hai.
            await axios.post(`${API_URL}/publish`, submitData, { headers });
            
            setSuccess("Notice published successfully! ✓");
            setFormData({
                title: "",
                description: "",
                category: "Notice",
                audience: "All Students",
                department: "Global",
                isNewBadge: false
            });
            setPdfFile(null);
            setPdfName("");

            // Refresh notices list
            fetchPublishedNotices();
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            console.error("Publish Error:", err);
            setError(err.response?.data?.message || "Failed to publish notice");
            setTimeout(() => setError(""), 4000);
        } finally {
            setLoading(false);
        }
    };

    // Delete notice
    const handleDelete = async (noticeId) => {
        if (!window.confirm("Are you sure you want to delete this notice?")) return;

        try {
            const headers = { Authorization: `Bearer ${token}` };
            await axios.delete(`${API_URL}/delete/${noticeId}`, { headers });
            setSuccess("Notice deleted successfully");
            fetchPublishedNotices();
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            console.error("Delete Error:", err);
            setError("Failed to delete notice");
            setTimeout(() => setError(""), 3000);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getCategoryColor = (category) => {
        const colors = {
            "Notice": "#0284c7",
            "Tender": "#dc2626",
            "Placement": "#16a34a",
            "Award": "#f59e0b",
            "Meeting": "#8b5cf6",
            "News": "#06b6d4",
            "Circular": "#ec4899"
        };
        return colors[category] || "#64748b";
    };

    return (
        <DashboardLayout title="Publish Academic Notices" role="academic_incharge">
            
            {error && (
                <div style={{ padding: '12px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <AlertCircle size={20}/> {error}
                </div>
            )}

            {success && (
                <div style={{ padding: '12px', background: '#dcfce7', color: '#16a34a', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <CheckCircle size={20}/> {success}
                </div>
            )}

            {/* PUBLISHING FORM */}
            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden', marginBottom: '25px' }}>
                
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Send size={24} color="#0284c7" />
                        Publish New Notice
                    </h4>
                    <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                        This notice will be published to all targeted students, faculty, and HODs
                    </p>
                </div>

                <form onSubmit={handlePublish} style={{ padding: '25px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        {/* Title */}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155', fontSize: '0.95rem' }}>Notice Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="E.g., Mid Term Exam Form Submission"
                                maxLength={100}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', fontSize: '0.95rem', fontFamily: 'inherit' }}
                            />
                            <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>{formData.title.length}/100</p>
                        </div>

                        {/* Description */}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155', fontSize: '0.95rem' }}>Description/Content *</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Provide full details about the notice..."
                                rows={5}
                                maxLength={1000}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', fontSize: '0.95rem', fontFamily: 'inherit', resize: 'none' }}
                            />
                            <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>{formData.description.length}/1000</p>
                        </div>

                        {/* Category */}
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155', fontSize: '0.95rem' }}>Notice Type *</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', fontSize: '0.95rem', background: 'white' }}
                            >
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>

                        {/* Department */}
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155', fontSize: '0.95rem' }}>Department/Scope *</label>
                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleInputChange}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', fontSize: '0.95rem', background: 'white' }}
                            >
                                {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                            </select>
                        </div>

                        {/* Audience */}
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155', fontSize: '0.95rem' }}>Target Audience *</label>
                            <select
                                name="audience"
                                value={formData.audience}
                                onChange={handleInputChange}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', fontSize: '0.95rem', background: 'white' }}
                            >
                                {audienceOptions.map(aud => <option key={aud} value={aud}>{aud}</option>)}
                            </select>
                        </div>

                        {/* New Badge */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                type="checkbox"
                                name="isNewBadge"
                                checked={formData.isNewBadge}
                                onChange={handleInputChange}
                                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            />
                            <label style={{ fontWeight: 'bold', color: '#334155', fontSize: '0.95rem', cursor: 'pointer', margin: 0 }}>
                                Show "New" Badge on Home Page
                            </label>
                        </div>
                    </div>

                    {/* PDF Upload */}
                    <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '2px dashed #cbd5e1', marginBottom: '20px', textAlign: 'center' }}>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                            id="pdfUpload"
                        />
                        <label htmlFor="pdfUpload" style={{ cursor: 'pointer', display: 'block' }}>
                            <FileUp size={32} color="#0284c7" style={{ margin: '0 auto 10px auto' }} />
                            <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', color: '#334155' }}>Upload PDF (Optional)</p>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Click to select or drag PDF file here</p>
                            {pdfName && <p style={{ margin: '10px 0 0 0', fontSize: '0.9rem', color: '#16a34a', fontWeight: 'bold' }}>✓ {pdfName}</p>}
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '12px 20px',
                            background: loading ? '#cbd5e1' : '#0284c7',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            fontSize: '1rem',
                            transition: 'all 0.3s'
                        }}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={20} className="animate-spin" /> Publishing...
                            </>
                        ) : (
                            <>
                                <Send size={20} /> Publish Notice
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* PUBLISHED NOTICES LIST */}
            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <BookOpen size={24} color="#ea580c" />
                        Published Notices
                    </h4>
                    <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                        Notices you have published for students, faculty, and HODs
                    </p>
                </div>

                <div style={{ padding: '20px' }}>
                    {loadingNotices ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#0284c7' }}>
                            <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto 10px auto' }} />
                            <p style={{ fontWeight: 'bold' }}>Loading notices...</p>
                        </div>
                    ) : publishedNotices.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            <BookOpen size={40} style={{ margin: '0 auto 10px auto', opacity: 0.3 }} />
                            <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: 0 }}>No notices published yet</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '15px' }}>
                            {publishedNotices.map((notice, idx) => (
                                <div 
                                    key={notice._id || idx} 
                                    style={{ 
                                        padding: '20px', 
                                        border: '1px solid #e2e8f0', 
                                        borderRadius: '10px', 
                                        background: '#fafbfc',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = '#f1f5f9'}
                                    onMouseOut={(e) => e.currentTarget.style.background = '#fafbfc'}
                                >
                                    {/* Title Row */}
                                    <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: '15px', marginBottom: '10px' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                                                <span 
                                                    style={{ 
                                                        background: getCategoryColor(notice.category), 
                                                        color: 'white', 
                                                        padding: '4px 12px', 
                                                        borderRadius: '20px', 
                                                        fontSize: '0.75rem', 
                                                        fontWeight: 'bold' 
                                                    }}
                                                >
                                                    {notice.category}
                                                </span>
                                                {notice.isNewBadge && (
                                                    <span style={{ background: '#dc2626', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                                        NEW
                                                    </span>
                                                )}
                                            </div>
                                            <h5 style={{ margin: '8px 0', color: '#0f172a', fontSize: '1rem', fontWeight: 'bold' }}>
                                                {notice.title}
                                            </h5>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(notice._id)}
                                            style={{
                                                background: '#fef2f2',
                                                color: '#dc2626',
                                                border: '1px solid #fca5a5',
                                                padding: '8px 12px',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '5px',
                                                fontWeight: 'bold',
                                                fontSize: '0.85rem',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseOver={(e) => {
                                                e.currentTarget.style.background = '#dc2626';
                                                e.currentTarget.style.color = 'white';
                                            }}
                                            onMouseOut={(e) => {
                                                e.currentTarget.style.background = '#fef2f2';
                                                e.currentTarget.style.color = '#dc2626';
                                            }}
                                        >
                                            <Trash2 size={16} /> Delete
                                        </button>
                                    </div>

                                    {/* Description */}
                                    <p style={{ margin: '10px 0', color: '#475569', fontSize: '0.9rem', lineHeight: '1.4' }}>
                                        {notice.description.substring(0, 150)}
                                        {notice.description.length > 150 ? '...' : ''}
                                    </p>

                                    {/* Meta Info */}
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginTop: '12px', padding: '12px', background: 'white', borderRadius: '6px', fontSize: '0.85rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b' }}>
                                            <Calendar size={14} /> {formatDate(notice.date)}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b' }}>
                                            <Users size={14} /> {notice.audience}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b' }}>
                                            📍 {notice.department}
                                        </span>
                                        {notice.fileUrl && (
                                            <a 
                                                href={notice.fileUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#0284c7', textDecoration: 'none', fontWeight: 'bold' }}
                                            >
                                                📄 View PDF
                                            </a>
                                        )}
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

export default AcademicNotice;
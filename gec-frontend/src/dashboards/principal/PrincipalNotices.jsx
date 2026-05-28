import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Megaphone, Bell, Users, Upload, Send, X, CheckCircle, Trash2, Layers, MapPin, XCircle, FileText, Calendar, ChevronDown, Check, Info } from "lucide-react";

const PrincipalNotices = () => {
    const { token } = useAuth();
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "Notice",
        audience: "Public",
        isNewBadge: true, 
        pdfFile: null
    });

    const categoriesList = [
        { value: "Notice", label: "General Notice" },
        { value: "News", label: "Latest News" },
        { value: "Tender", label: "Tender" },
        { value: "Placement", label: "Placement & Internships" },
        { value: "Award", label: "Awards & Achievements" },
        { value: "Meeting", label: "Meetings" }
    ];

    const audiencesList = [
        {
            group: "Global",
            options: [
                { value: "Public", label: "Public (Show on Home Page)" },
                { value: "All Campus", label: "Everyone (Campus Wide)" }
            ]
        },
        {
            group: "Specific Departments",
            options: [
                { value: "Library", label: "Library Only" },
                { value: "Hostel", label: "Hostel Only" },
                { value: "All Staff", label: "All Non-Teaching Staff" },
                { value: "All Faculty", label: "All Faculty Members" },
                { value: "HODs", label: "All HODs Only" }
            ]
        },
        {
            group: "Departments",
            options: [
                { value: "CE", label: "Civil Dept." },
                { value: "ME", label: "Mechanical Dept." },
                { value: "EE", label: "Electrical Dept." },
                { value: "ECE", label: "ECE Dept." },
                { value: "CSE", label: "CSE Dept." },
                { value: "CECA", label: "CECA Dept." }
            ]
        }
    ];

    useEffect(() => {
        const handleClickOutside = () => setActiveDropdown(null);
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);

    const fetchNotices = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/notice/all", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotices(res.data);
        } catch (err) {
            setError("Failed to load notices.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchNotices();
    }, [token, fetchNotices]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({ ...prev, pdfFile: e.target.files[0] }));
    };

    const handleDropdownSelect = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        setActiveDropdown(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            const submitData = new FormData();
            submitData.append("title", formData.title);
            submitData.append("description", formData.description);
            submitData.append("category", formData.category);
            submitData.append("audience", formData.audience);
            submitData.append("isNewBadge", formData.isNewBadge);
            submitData.append("department", "Global");
            submitData.append("issuedByRole", "Principal");

            if (formData.pdfFile) {
                submitData.append("pdfFile", formData.pdfFile);
            }

            await axios.post("http://127.0.0.1:5000/api/notice/publish", submitData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data"
                }
            });

            setSuccessMsg("Notice published successfully!");
            setShowModal(false);
            setFormData({ title: "", description: "", category: "Notice", audience: "Public", isNewBadge: true, pdfFile: null });
            fetchNotices();
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch (err) {
            setError("Failed to publish notice. Please try again.");
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this notice? The attached PDF will also be permanently removed.")) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/notice/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotices(notices.filter(n => n._id !== id));
            setSuccessMsg("Notice deleted.");
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch (err) {
            alert("Failed to delete notice.");
        }
    };

    const getCategoryStyles = (category) => {
        switch (category) {
            case 'Tender': return { bg: '#fffbeb', color: '#d97706', border: '#fde68a' };
            case 'Placement': return { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' };
            case 'Award': return { bg: '#f5f3ff', color: '#7c3aed', border: '#ddd6fe' };
            case 'Meeting': return { bg: '#fef2f2', color: '#dc2626', border: '#fca5a5' };
            case 'News': return { bg: '#e0f2fe', color: '#0369a1', border: '#bae6fd' };
            default: return { bg: '#f0f9ff', color: '#0284c7', border: '#bae6fd' };
        }
    };

    const getCategoryLabel = (val) => categoriesList.find(c => c.value === val)?.label || val;
    const getAudienceLabel = (val) => {
        for (const group of audiencesList) {
            const found = group.options.find(o => o.value === val);
            if (found) return found.label;
        }
        return val;
    };

    // 🌟 HELPER TO SHOW CLEAR VISIBILITY INSTRUCTIONS
    const getVisibilityMessage = (audience) => {
        if (audience === 'Public') return "Visible on the Home Page without login (For everyone outside the college).";
        if (audience === 'All Campus') return "Visible to all Students, Faculty, and Staff inside their portals.";
        if (audience === 'Hostel') return "Visible inside the Hostel portal only.";
        if (['Library', 'All Staff', 'All Faculty', 'HODs'].includes(audience)) return `Visible inside the ${audience} portal only.`;
        return `Visible only to Students and Faculty of the ${audience} Department.`;
    };

    return (
        <DashboardLayout title="Notice & Announcements" role="principal">
            <style>
                {`
                .custom-dropdown-item { padding: 10px 15px; cursor: pointer; transition: background-color 0.2s; color: #475569; display: flex; align-items: center; justify-content: space-between; }
                .custom-dropdown-item:hover { background-color: #f8fafc; color: #0f172a; }
                .custom-dropdown-item.active { color: #0284c7; font-weight: 600; }
                .custom-dropdown-header { padding: 8px 15px; font-size: 0.75rem; font-weight: 800; color: #64748b; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; border-top: 1px solid #e2e8f0; text-transform: uppercase; letter-spacing: 0.5px; }
                div:first-child > .custom-dropdown-header { border-top: none; }
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 10px; }
                
                /* Modal Animation */
                .modal-content { animation: slideIn 0.3s ease-out; }
                @keyframes slideIn { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
                `}
            </style>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {successMsg && (
                    <div style={{ background: '#f0fdf4', border: '1px solid #86efac', padding: '15px', borderRadius: '8px', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' }}>
                        <CheckCircle size={20} /> {successMsg}
                    </div>
                )}

                {error && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '15px', borderRadius: '8px', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' }}>
                        <XCircle size={20} /> {error}
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Megaphone size={28} color="#0284c7" /> Notice & Announcement Hub
                        </h2>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>Publish notices to the Public Home Page or target specific college departments.</p>
                    </div>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#0284c7', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', transition: '0.2s', fontSize: '1rem' }}>
                        <Send size={18} /> Publish New Notice
                    </button>
                </div>

                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Bell size={20} color="#0284c7" />
                        <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>Previously Published Notices</h4>
                    </div>

                    <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
                        {loading ? <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>Loading records...</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                                        <th style={{ padding: '15px', width: '60px' }}>Sl No.</th>
                                        <th style={{ padding: '15px' }}>Notice Details</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Category</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Target Audience</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Published On</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {notices.length === 0 ? <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No notices published yet.</td></tr> :
                                        notices.map((notice, i) => {
                                            const catStyles = getCategoryStyles(notice.category);
                                            return (
                                                <tr key={notice._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                    <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{i + 1}</td>
                                                    <td style={{ padding: '15px' }}>
                                                        <div style={{ fontWeight: '700', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <FileText size={16} color="#94a3b8" /> {notice.title}
                                                            {notice.isNewBadge && <span style={{ color: 'white', background: '#ef4444', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>NEW</span>}
                                                            {notice.fileUrl && <a href={notice.fileUrl} target="_blank" rel="noreferrer" style={{fontSize: '0.8rem', color: '#10b981', marginLeft: '5px'}}>PDF</a>}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        <span style={{ background: catStyles.bg, color: catStyles.color, border: `1px solid ${catStyles.border}`, padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                            {notice.category}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                            <Users size={14} color="#94a3b8" /> {notice.audience}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '15px', textAlign: 'center', color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                                            <Calendar size={14} color="#94a3b8" />
                                                            {new Date(notice.date || notice.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        <button onClick={() => handleDelete(notice._id)} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', padding: '8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', margin: '0 auto', transition: '0.2s' }} title="Delete Notice">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    }
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* 🌟 REFINED PROFESSIONAL MODAL */}
                {showModal && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                        
                        <div className="modal-content" style={{ background: '#f8fafc', borderRadius: '12px', width: '95%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden' }}>

                            {/* Modal Header Fixed */}
                            <div style={{ padding: '20px 25px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                                <div>
                                    <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}><Send size={20} color="#0284c7" /> Create New Notice</h3>
                                </div>
                                <button onClick={() => setShowModal(false)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', color: '#64748b', display: 'flex' }}><X size={20} /></button>
                            </div>

                            {/* Modal Body Scrollable */}
                            <form onSubmit={handleSubmit} style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', padding: '25px', flexGrow: 1 }}>
                                
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Notice Title *</label>
                                    <input type="text" name="title" required value={formData.title} onChange={handleInputChange} placeholder="e.g., Final Semester Exam Schedule" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', color: '#0f172a' }} />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div style={{ position: 'relative' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}><Layers size={16} /> Category *</label>
                                        <div onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === 'category' ? null : 'category'); }} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: `1px solid ${activeDropdown === 'category' ? '#0284c7' : '#cbd5e1'}`, background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                            <span style={{ color: '#0f172a', fontSize: '0.95rem' }}>{getCategoryLabel(formData.category)}</span>
                                            <ChevronDown size={18} color="#64748b" style={{ transform: activeDropdown === 'category' ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }} />
                                        </div>
                                        {activeDropdown === 'category' && (
                                            <div className="custom-scrollbar" style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', background: 'white', borderRadius: '8px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', zIndex: 50, overflow: 'hidden' }}>
                                                {categoriesList.map(item => (
                                                    <div key={item.value} className={`custom-dropdown-item ${formData.category === item.value ? 'active' : ''}`} onClick={() => handleDropdownSelect('category', item.value)}>
                                                        {item.label}
                                                        {formData.category === item.value && <Check size={16} />}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ position: 'relative' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}><MapPin size={16} /> Target Audience *</label>
                                        <div onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === 'audience' ? null : 'audience'); }} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: `1px solid ${activeDropdown === 'audience' ? '#0284c7' : '#cbd5e1'}`, background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                            <span style={{ color: '#0f172a', fontSize: '0.95rem' }}>{getAudienceLabel(formData.audience)}</span>
                                            <ChevronDown size={18} color="#64748b" style={{ transform: activeDropdown === 'audience' ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }} />
                                        </div>
                                        {activeDropdown === 'audience' && (
                                            <div className="custom-scrollbar" style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', background: 'white', borderRadius: '8px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', zIndex: 50, maxHeight: '200px', overflowY: 'auto' }}>
                                                {audiencesList.map((group, gIndex) => (
                                                    <div key={gIndex}>
                                                        <div className="custom-dropdown-header">{group.group}</div>
                                                        {group.options.map(item => (
                                                            <div key={item.value} className={`custom-dropdown-item ${formData.audience === item.value ? 'active' : ''}`} onClick={() => handleDropdownSelect('audience', item.value)}>
                                                                {item.label}
                                                                {formData.audience === item.value && <Check size={16} />}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* 🌟 NEW: Visibility Helper Box */}
                                <div style={{ background: '#e0f2fe', padding: '10px 15px', borderRadius: '6px', display: 'flex', gap: '8px', alignItems: 'center', border: '1px solid #bae6fd', color: '#0369a1' }}>
                                    <Info size={16} style={{ flexShrink: 0 }}/>
                                    <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                                        {getVisibilityMessage(formData.audience)}
                                    </span>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Description / Message *</label>
                                    <textarea name="description" required rows="3" value={formData.description} onChange={handleInputChange} placeholder="Write the detailed notice here..." style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', color: '#0f172a', resize: 'vertical' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Attach Official Document (PDF Optional)</label>
                                    <div style={{ border: '2px dashed #cbd5e1', padding: '20px', borderRadius: '8px', textAlign: 'center', background: '#f8fafc' }}>
                                        <Upload size={24} color={formData.pdfFile ? "#0284c7" : "#94a3b8"} style={{ marginBottom: '8px' }} />
                                        <p style={{ margin: '0 0 10px 0', color: '#475569', fontWeight: '600', fontSize: '0.9rem' }}>
                                            {formData.pdfFile ? formData.pdfFile.name : "Drag & Drop your PDF here or click below"}
                                        </p>
                                        <input type="file" id="pdfUpload" accept="application/pdf" onChange={handleFileChange} style={{ display: 'none' }} />
                                        <label htmlFor="pdfUpload" style={{ background: '#f1f5f9', color: '#0f172a', padding: '6px 15px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', border: '1px solid #cbd5e1', display: 'inline-block' }}>
                                            {formData.pdfFile ? "Change File" : "Browse Files"}
                                        </label>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input type="checkbox" id="isNewBadge" name="isNewBadge" checked={formData.isNewBadge} onChange={handleInputChange} style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#0284c7' }} />
                                    <label htmlFor="isNewBadge" style={{ fontSize: '0.9rem', fontWeight: '600', color: '#0f172a', cursor: 'pointer' }}>Show "New" Blinking Badge</label>
                                </div>
                            </form>
                            
                            {/* Modal Footer Fixed */}
                            <div style={{ padding: '15px 25px', background: 'white', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '15px', flexShrink: 0 }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#475569', fontWeight: '600', cursor: 'pointer', transition: '0.2s' }}>Cancel</button>
                                <button type="submit" onClick={handleSubmit} disabled={submitting} style={{ flex: 2, padding: '12px', background: '#0284c7', border: 'none', borderRadius: '8px', color: 'white', fontWeight: '600', cursor: submitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s' }}>
                                    {submitting ? 'Publishing...' : <><Send size={18} /> Publish Notice</>}
                                </button>
                            </div>

                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default PrincipalNotices;
import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Calendar as CalIcon, Trash2, Loader2, UploadCloud, FileText, CheckCircle, Download, FileSpreadsheet, Info } from "lucide-react";

const AnnualAcademicSchedule = () => {
    const { token } = useAuth();
    const [events, setEvents] = useState([]);
    
    // PDF Upload States
    const [pdfFile, setPdfFile] = useState(null);
    const [pdfUrl, setPdfUrl] = useState(""); 
    
    // CSV Bulk Upload States
    const [activeTab, setActiveTab] = useState("Manual"); // 'Manual' or 'CSV'
    const [csvFile, setCsvFile] = useState(null);
    const [uploadingCsv, setUploadingCsv] = useState(false);

    // General States
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingPdf, setUploadingPdf] = useState(false);
    const [deletingPdf, setDeletingPdf] = useState(false); 
    
    const [form, setForm] = useState({ title: '', date: '', day: '', duration: '', type: 'Holiday' });

    const API_URL = "http://127.0.0.1:5000/api/incharge/calendar";

    const fetchCalendar = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_URL}`);
            setEvents(res.data.events || res.data);
            setPdfUrl(res.data.pdfUrl || ""); 
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCalendar();
    }, []);

    // --- MANUAL EVENT HANDLERS ---
    const handleDateChange = (e) => {
        const selectedDate = new Date(e.target.value);
        const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
        setForm({ ...form, date: e.target.value, day: dayName });
    };

    const handleAddEvent = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await axios.post(`${API_URL}`, form, { headers: { Authorization: `Bearer ${token}` } });
            fetchCalendar(); 
            setForm({ title: '', date: '', day: '', duration: '', type: 'Holiday' });
            alert("Event Added to College Calendar!");
        } catch (err) {
            alert("Failed to add event.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if(!window.confirm("Remove this event from all dashboards?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchCalendar();
        } catch (err) {
            alert("Failed to delete event.");
        }
    };

   // --- CSV BULK UPLOAD HANDLERS ---
    const downloadCsvFormat = () => {
        const csvContent = "Title,Date(DD-MM-YYYY),Day,Duration,Type";
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', 'Calendar_Format.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };
    const handleCsvUpload = (e) => {
        e.preventDefault();
        if (!csvFile) return alert("Please select a CSV file first!");

        const reader = new FileReader();
        reader.onload = async ({ target }) => {
            const csv = target.result;
            const lines = csv.split('\n');
            const result = [];

            // Ignore header row, start from index 1
            for (let i = 1; i < lines.length; i++) {
                if (!lines[i].trim()) continue;
                const currentline = lines[i].split(',');
                
                if(currentline.length >= 5) {
                    // Convert DD-MM-YYYY to YYYY-MM-DD for Database
                    const rawDate = currentline[1].trim();
                    const dateParts = rawDate.split('-');
                    let formattedDate = rawDate;
                    
                    if (dateParts.length === 3) {
                        // dateParts[0] = DD, dateParts[1] = MM, dateParts[2] = YYYY
                        formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`; 
                    }

                    result.push({
                        title: currentline[0].trim(),
                        date: formattedDate, // Sending YYYY-MM-DD to backend
                        day: currentline[2].trim(),
                        duration: currentline[3].trim(),
                        type: currentline[4].trim()
                    });
                }
            }

            if (result.length === 0) return alert("No valid data found in CSV!");

            setUploadingCsv(true);
            try {
                await axios.post(`${API_URL}/bulk`, result, { headers: { Authorization: `Bearer ${token}` } });
                fetchCalendar();
                setCsvFile(null);
                alert(`${result.length} Events Added Successfully!`);
            } catch(err) {
                console.error(err);
                alert("Failed to upload bulk events.");
            } finally {
                setUploadingCsv(false);
            }
        };
        reader.readAsText(csvFile);
    };

    // --- PDF HANDLERS ---
    const handlePdfUpload = async (e) => {
        e.preventDefault();
        if (!pdfFile) return alert("Please select a PDF file first!");

        setUploadingPdf(true);
        const formData = new FormData();
        formData.append("calendarPdf", pdfFile); 

        try {
            const res = await axios.post(`${API_URL}/upload-pdf`, formData, { 
                headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } 
            });
            setPdfUrl(res.data.pdfUrl); 
            setPdfFile(null); 
            alert("BEU Official Calendar PDF Uploaded successfully!");
        } catch(err) { 
            console.error(err);
            alert("Failed to upload PDF. Ensure backend route is configured for Multer."); 
        } finally {
            setUploadingPdf(false);
        }
    };

    const handleDeletePdf = async () => {
        if(!window.confirm("Are you sure you want to remove the Official PDF from all portals?")) return;
        setDeletingPdf(true);
        try {
            await axios.delete(`${API_URL}/pdf`, { headers: { Authorization: `Bearer ${token}` } });
            setPdfUrl("");
            alert("Official PDF removed successfully.");
        } catch (err) {
            console.error(err);
            alert("Failed to delete PDF.");
        } finally {
            setDeletingPdf(false);
        }
    };

    return (
        <DashboardLayout title="Manage Academic Schedule" role="academic_incharge">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', alignItems: 'start' }}>
                
                {/* LEFT SIDE: FORMS */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* ADD EVENT SECTION (MANUAL & CSV TABS) */}
                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Add Event to Global Calendar</h4>
                        
                        {/* Tab Buttons */}
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                            <button onClick={() => setActiveTab("Manual")} style={{ background: activeTab === "Manual" ? '#0f172a' : '#f1f5f9', color: activeTab === "Manual" ? 'white' : '#64748b', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' }}>Manual Entry</button>
                            <button onClick={() => setActiveTab("CSV")} style={{ background: activeTab === "CSV" ? '#0f172a' : '#f1f5f9', color: activeTab === "CSV" ? 'white' : '#64748b', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' }}>CSV Bulk Upload</button>
                        </div>

                        {/* MANUAL ENTRY TAB */}
                        {activeTab === "Manual" && (
                            <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeIn 0.3s' }}>
                                <input type="text" placeholder="Event Title (e.g. Holi)" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                                <input type="date" value={form.date} onChange={handleDateChange} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                                <input type="text" placeholder="Day (e.g. Monday)" value={form.day} onChange={e => setForm({...form, day: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                                <input type="text" placeholder="Duration (e.g. 1,2)" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                                    <option value="Holiday">Holiday</option>
                                    <option value="Exam">Examination</option>
                                    <option value="Event">College Event</option>
                                </select>
                                <button type="submit" disabled={saving} style={{ background: '#0f172a', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>{saving ? "Adding..." : "Add to Calendar"}</button>
                            </form>
                        )}

                        {/* CSV BULK UPLOAD TAB */}
                        {activeTab === "CSV" && (
                            <div style={{ animation: 'fadeIn 0.3s' }}>
                                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '15px', display: 'flex', gap: '8px', alignItems: 'start' }}>
                                    <Info size={18} style={{ flexShrink: 0, marginTop: '2px' }}/>
                                    <div>
                                        <strong>CSV Upload Rules:</strong><br/>
                                        1. Download the format using the button below.<br/>
                                        2. Fill data from row 2 onwards. <strong>Do NOT change the header row.</strong><br/>
                                        {/* 🌟 UPDATED INSTRUCTION TEXT */}
                                        3. Date format must be strictly <strong>DD-MM-YYYY</strong> (e.g. 02-03-2026).
                                    </div>
                                </div>

                                <button type="button" onClick={downloadCsvFormat} style={{ width: '100%', background: 'white', color: '#0284c7', border: '1px solid #0284c7', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '15px' }}>
                                    <Download size={16} /> Download CSV Format
                                </button>

                                <form onSubmit={handleCsvUpload} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <input 
                                        type="file" 
                                        accept=".csv" 
                                        onChange={e => setCsvFile(e.target.files[0])} 
                                        style={{ padding: '10px', borderRadius: '6px', border: '1px dashed #cbd5e1', background: '#f8fafc', cursor: 'pointer' }} 
                                    />
                                    <button type="submit" disabled={uploadingCsv || !csvFile} style={{ background: '#16a34a', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', cursor: uploadingCsv || !csvFile ? 'not-allowed' : 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: uploadingCsv || !csvFile ? 0.7 : 1 }}>
                                        {uploadingCsv ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />} 
                                        {uploadingCsv ? "Uploading Events..." : "Upload CSV Data"}
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>

                    {/* FILE UPLOAD SECTION (PDF) */}
                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FileText size={18} color="#0284c7" /> BEU Official PDF Upload
                        </h4>
                        
                        {pdfUrl && (
                            <div style={{ marginBottom: '15px', padding: '10px', background: '#f0fdf4', borderRadius: '6px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a' }}>
                                    <CheckCircle size={16} />
                                    <span>Active PDF: <a href={pdfUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0284c7', fontWeight: 'bold', textDecoration: 'none' }}>View File</a></span>
                                </div>
                                <button onClick={handleDeletePdf} disabled={deletingPdf} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold' }}>
                                    {deletingPdf ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Remove
                                </button>
                            </div>
                        )}

                        <form onSubmit={handlePdfUpload} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <input 
                                type="file" 
                                accept="application/pdf" 
                                onChange={e => setPdfFile(e.target.files[0])} 
                                style={{ padding: '10px', borderRadius: '6px', border: '1px dashed #cbd5e1', background: '#f8fafc', cursor: 'pointer' }} 
                            />
                            <button type="submit" disabled={uploadingPdf || !pdfFile} style={{ background: '#16a34a', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: uploadingPdf || !pdfFile ? 'not-allowed' : 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: uploadingPdf || !pdfFile ? 0.7 : 1 }}>
                                {uploadingPdf ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />} 
                                {uploadingPdf ? "Uploading to Cloud..." : "Upload New PDF"}
                            </button>
                        </form>
                    </div>
                </div>

                {/* RIGHT SIDE: EXISTING EVENTS (Delete Event Option) */}
                <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '10px' }}><CalIcon size={20} color="#0284c7"/> Scheduled Dates</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '70vh', overflowY: 'auto' }}>
                        {loading ? <div style={{textAlign:'center', padding:'20px'}}><Loader2 className="animate-spin" color="#64748b" /></div> : events.length === 0 ? <p style={{color:'#64748b', textAlign:'center'}}>No events found.</p> : events.map(ev => (
                            <div key={ev._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: '#f8fafc', borderRadius: '8px', borderLeft: `4px solid ${ev.type === 'Holiday' ? '#ef4444' : '#0284c7'}` }}>
                                <div>
                                    <h4 style={{ margin: '0 0 5px 0', color: '#0f172a' }}>{ev.title}</h4>
                                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>📅 {new Date(ev.date).toLocaleDateString('en-GB')} | {ev.day} | {ev.duration}</span>
                                </div>
                                <button onClick={() => handleDelete(ev._id)} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                    <Trash2 size={16}/>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default AnnualAcademicSchedule;
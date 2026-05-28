import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Coffee, Save, Loader2, CheckCircle, AlertCircle, FileSpreadsheet, Calendar, Info, Download, Clock, Building, Users } from "lucide-react";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const MessMenu = () => {
    const { token } = useAuth();
    const [weeklyMenu, setWeeklyMenu] = useState({});
    const [effectiveDate, setEffectiveDate] = useState("");
    
    // --- NAYA STATE TIMINGS KE LIYE ---
    const [timings, setTimings] = useState({
        breakfast: "08:30 AM - 10:00 AM",
        lunch: "01:00 PM - 02:00 PM",
        snacks: "05:00 PM - 06:00 PM",
        dinner: "08:00 PM - 10:00 PM"
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const res = await axios.get("http://127.0.0.1:5000/api/hostel/mess/all", { 
                    headers: { Authorization: `Bearer ${token}` } 
                });
                
                const initialMenu = {};
                days.forEach(day => {
                    initialMenu[day] = res.data.menu?.[day] || { breakfast: "", lunch: "", snacks: "", dinner: "" };
                });
                
                setWeeklyMenu(initialMenu);
                
                if(res.data.effectiveDate) {
                    setEffectiveDate(new Date(res.data.effectiveDate).toISOString().split('T')[0]);
                } else {
                    setEffectiveDate(new Date().toISOString().split('T')[0]);
                }

                // Agar DB me timings hain toh usko set karo
                if(res.data.timings) {
                    setTimings({
                        breakfast: res.data.timings.breakfast || "08:30 AM - 10:00 AM",
                        lunch: res.data.timings.lunch || "01:00 PM - 02:00 PM",
                        snacks: res.data.timings.snacks || "05:00 PM - 06:00 PM",
                        dinner: res.data.timings.dinner || "08:00 PM - 10:00 PM"
                    });
                }
                
            } catch (err) {
                console.error(err);
                setMessage({ type: 'error', text: "Failed to load mess menu." });
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchMenu();
    }, [token]);

    const handleInputChange = (day, meal, value) => {
        setWeeklyMenu(prev => ({
            ...prev,
            [day]: { ...prev[day], [meal]: value }
        }));
    };

    const handleDownloadTemplate = () => {
        const headers = ["Day", "Breakfast", "Lunch", "Snacks", "Dinner"];
        const rows = days.map(day => [day, "", "", "", ""]);
        
        let csvContent = headers.join(",") + "\n";
        rows.forEach(row => {
            csvContent += row.join(",") + "\n";
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "Mess_Menu_Template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const text = evt.target.result;
                const rows = text.split('\n');
                const newMenu = { ...weeklyMenu };
                
                for(let i = 1; i < rows.length; i++) {
                    if(!rows[i].trim()) continue;
                    
                    const cols = rows[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => {
                        let trimmed = col.trim();
                        if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
                            trimmed = trimmed.substring(1, trimmed.length - 1);
                        }
                        return trimmed;
                    });

                    if(cols.length >= 5) {
                        const dayName = cols[0].trim();
                        if(days.includes(dayName)) {
                            newMenu[dayName] = {
                                breakfast: cols[1] || "",
                                lunch: cols[2] || "",
                                snacks: cols[3] || "",
                                dinner: cols[4] || "",
                            };
                        }
                    }
                }
                setWeeklyMenu(newMenu);
                setMessage({ type: 'success', text: "CSV loaded into table! Click 'Save Menu' to finalize." });
                e.target.value = null; 
            } catch (error) {
                setMessage({ type: 'error', text: "Failed to parse CSV. Make sure format is correct." });
            }
        };
        reader.readAsText(file);
    };

    const handleSaveMenu = async () => {
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            await axios.put("http://127.0.0.1:5000/api/hostel/mess/update", 
            { 
                menu: weeklyMenu, 
                effectiveDate: effectiveDate,
                timings: timings // --- Yahan timings bhi bhej di Backend me ---
            }, 
            { headers: { Authorization: `Bearer ${token}` } });
            
            setMessage({ type: 'success', text: "Weekly Mess Menu & Timings saved successfully!" });
            setTimeout(() => setMessage({ type: '', text: '' }), 4000);
        } catch (err) {
            setMessage({ type: 'error', text: "Failed to update mess menu." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout title="Mess Menu Management" role="hostel">
            <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                
                {/* Header Area */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Coffee size={28} color="#f59e0b" />
                            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.4rem' }}>Centralized Mess Menu</h3>
                        </div>
                        
                        {/* 🌟 Professional Badges indicating it's for both Hostels */}
                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span style={{ background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Building size={14}/> Boys Hostel
                            </span>
                            <span style={{ background: '#fce7f3', color: '#be185d', border: '1px solid #fbcfe8', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Building size={14}/> Girls Hostel
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                        {/* Effective Date Selector */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
                            <Calendar size={18} color="#64748b"/>
                            <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#475569' }}>Effective From:</label>
                            <input 
                                type="date" 
                                value={effectiveDate} 
                                onChange={(e) => setEffectiveDate(e.target.value)} 
                                style={{ border: 'none', background: 'transparent', outline: 'none', fontWeight: 'bold', color: '#0f172a', fontFamily: 'inherit', cursor: 'pointer' }}
                            />
                        </div>

                        {/* Save Button */}
                        <button onClick={handleSaveMenu} disabled={saving || loading} style={{ background: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)', transition: '0.2s', opacity: saving ? 0.7 : 1 }}>
                            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Save Menu & Timings
                        </button>
                    </div>
                </div>

                {/* 🌟 Professional Note/Info Alert */}
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '15px 20px', borderRadius: '8px', marginBottom: '25px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <Users size={24} color="#dc2626" style={{ marginTop: '2px' }}/>
                    <div>
                        <strong style={{ color: '#991b1b', fontSize: '0.95rem' }}>Common Mess Schedule Applies to All Residents</strong>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#b91c1c', lineHeight: '1.5' }}>
                            The menu and timings configured below act as a central schedule. Any updates saved here will be universally applied and immediately visible to students of <strong>both Boys and Girls Hostels</strong> on their respective student portals.
                        </p>
                    </div>
                </div>

                {/* Info & Bulk Upload Box */}
                <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', maxWidth: '600px' }}>
                        <Info size={24} color="#0284c7" style={{ marginTop: '2px', minWidth: '24px' }}/>
                        <div>
                            <strong style={{ color: '#0369a1', fontSize: '0.95rem' }}>Bulk Upload via CSV</strong>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#0c4a6e', lineHeight: '1.4' }}>
                                Download the template and fill it using MS Excel. <br/>
                                <span style={{ background: '#e0f2fe', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>Note about Commas (,):</span> If you are typing manually in a text editor and want to use a comma (e.g. <code>Rice, Dal</code>), you must wrap the text in double quotes like this: <code>"Rice, Dal"</code>.
                            </p>
                        </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={handleDownloadTemplate} style={{ background: 'white', color: '#0284c7', border: '1px solid #0284c7', padding: '8px 16px', borderRadius: '6px', fontSize: '0.9rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: '0.2s' }}>
                            <Download size={16}/> Download Template
                        </button>
                        
                        <input type="file" accept=".csv" id="csv-upload" onChange={handleFileUpload} style={{ display: 'none' }} />
                        <label htmlFor="csv-upload" style={{ background: '#0ea5e9', color: 'white', padding: '8px 16px', borderRadius: '6px', fontSize: '0.9rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: '0.2s', border: '1px solid #0284c7' }}>
                            <FileSpreadsheet size={16}/> Upload CSV
                        </label>
                    </div>
                </div>

                {/* --- TIMINGS CONFIGURATION PANEL --- */}
                <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: '#334155', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Clock size={18} color="#64748b" /> Meal Timings Configuration
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                        {['breakfast', 'lunch', 'snacks', 'dinner'].map(meal => (
                            <div key={meal}>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{meal}</label>
                                <input 
                                    type="text" 
                                    value={timings[meal]} 
                                    onChange={(e) => setTimings({...timings, [meal]: e.target.value})}
                                    placeholder="e.g. 08:30 AM - 10:00 AM"
                                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box', background: 'white' }}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Notifications */}
                {message.text && (
                    <div style={{ padding: '12px', marginBottom: '20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', background: message.type === 'error' ? '#fef2f2' : '#f0fdf4', color: message.type === 'error' ? '#ef4444' : '#16a34a', border: `1px solid ${message.type === 'error' ? '#fca5a5' : '#bbf7d0'}` }}>
                        {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />} {message.text}
                    </div>
                )}

                {/* Menu Table */}
                {loading ? <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px', color: '#64748b' }}><Loader2 size={30} className="animate-spin" /></div> : (
                    <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', color: '#475569' }}>
                                    <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0', width: '120px' }}>Day</th>
                                    {/* Headers me ab unki timing bhi dikhegi admin ke reference ke liye */}
                                    <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Breakfast <div style={{fontSize: '0.75rem', fontWeight: 'normal', color: '#94a3b8'}}>{timings.breakfast}</div></th>
                                    <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Lunch <div style={{fontSize: '0.75rem', fontWeight: 'normal', color: '#94a3b8'}}>{timings.lunch}</div></th>
                                    <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Snacks <div style={{fontSize: '0.75rem', fontWeight: 'normal', color: '#94a3b8'}}>{timings.snacks}</div></th>
                                    <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Dinner <div style={{fontSize: '0.75rem', fontWeight: 'normal', color: '#94a3b8'}}>{timings.dinner}</div></th>
                                </tr>
                            </thead>
                            <tbody>
                                {days.map(day => (
                                    <tr key={day} style={{ borderBottom: '1px solid #e2e8f0', background: 'white' }}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#334155', background: '#f8fafc' }}>{day}</td>
                                        {['breakfast', 'lunch', 'snacks', 'dinner'].map(meal => (
                                            <td key={meal} style={{ padding: '10px' }}>
                                                <textarea 
                                                    value={weeklyMenu[day]?.[meal] || ""} 
                                                    onChange={(e) => handleInputChange(day, meal, e.target.value)}
                                                    placeholder={`Enter ${meal}...`}
                                                    style={{ 
                                                        width: '100%', padding: '8px', borderRadius: '6px', 
                                                        border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical', 
                                                        minHeight: '50px', fontSize: '0.9rem', fontFamily: 'inherit',
                                                        boxSizing: 'border-box', background: '#fdfdfd'
                                                    }}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default MessMenu;
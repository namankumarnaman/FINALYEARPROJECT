import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { AlertTriangle, ShieldCheck, Loader2, Info, User, BookOpen } from "lucide-react";

const LibraryFines = () => {
    const { token } = useAuth();
    const [defaulters, setDefaulters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ text: "", type: "" });

    // Fetch Defaulters from Backend
    const fetchDefaulters = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/library/defaulters", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDefaulters(res.data);
        } catch (error) {
            console.error("Failed to load defaulters.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchDefaulters();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: "", type: "" }), 5000);
    };

    // Calculate Fine (₹5 per day)
    const calculateFineData = (dueDate) => {
        const today = new Date(); today.setHours(0,0,0,0);
        const due = new Date(dueDate); due.setHours(0,0,0,0);
        const diffDays = Math.ceil((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays > 0) {
            return { days: diffDays, amount: diffDays * 5 }; // ₹5 per day calculation
        }
        return { days: 0, amount: 0 };
    };

    // Handle Fine Relief / Waive Fine
    const handleWaiveFine = async (issueId, studentName) => {
        const reason = window.prompt(`Enter reason to waive fine for ${studentName} (e.g., Medical Issue, Principal Permission):`);
        
        if (reason && reason.trim().length > 3) {
            try {
                const res = await axios.put(`http://127.0.0.1:5000/api/library/waive-fine/${issueId}`, 
                { reason }, // Sending reason to backend (optional to save in history)
                { headers: { Authorization: `Bearer ${token}` } });
                
                showMessage(res.data.message, "success");
                
                // Remove from defaulters list locally as fine is 0 now
                setDefaulters(defaulters.filter(d => d._id !== issueId));
            } catch (err) {
                showMessage("Failed to waive fine.", "error");
            }
        } else if (reason !== null) {
            alert("Please enter a valid reason to provide fine relief.");
        }
    };

    return (
        <DashboardLayout title="Defaulters & Fine Management" role="library">
            
            {/* Top Notifications */}
            {message.text && (
                <div style={{ padding: '12px 20px', marginBottom: '20px', borderRadius: '8px', fontWeight: '600', 
                    background: message.type === 'success' ? '#f0fdf4' : '#fef2f2', 
                    color: message.type === 'success' ? '#16a34a' : '#dc2626',
                    borderLeft: `4px solid ${message.type === 'success' ? '#16a34a' : '#dc2626'}`
                }}>
                    {message.text}
                </div>
            )}

            {/* College Rule Note */}
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderLeft: '5px solid #f59e0b', padding: '15px 20px', borderRadius: '8px', marginBottom: '25px', display: 'flex', gap: '15px', alignItems: 'flex-start', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <Info size={24} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }}/>
                <div>
                    <h4 style={{ margin: '0 0 5px 0', color: '#b45309', fontSize: '1.1rem' }}>Library Fine Policy</h4>
                    <p style={{ margin: 0, color: '#92400e', fontSize: '0.95rem', fontWeight: '500' }}>
                        As per college rule, a late fine of <strong>₹5 each day</strong> is added automatically for overdue books. In case of valid emergencies or special permissions, library administration can grant fine relief using the action buttons below.
                    </p>
                </div>
            </div>

            <div className="card" style={{ background: 'white', borderRadius: '15px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                <div className="card-header" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, color: '#ef4444', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.3rem' }}>
                        <AlertTriangle size={24} /> Overdue Books & Defaulters List
                    </h4>
                    <span style={{ background: '#fef2f2', color: '#dc2626', padding: '6px 15px', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        {defaulters.length} Defaulters Found
                    </span>
                </div>
                
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#fef2f2', color: '#b91c1c', borderBottom: '2px solid #fca5a5' }}>
                                <th style={{ padding: '15px' }}>Sl No.</th>
                                <th style={{ padding: '15px' }}>Student Details</th>
                                <th style={{ padding: '15px' }}>Book Info</th>
                                <th style={{ padding: '15px' }}>Due Date</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Overdue Days</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Total Fine</th>
                                <th style={{ padding: '15px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                        <Loader2 size={30} className="animate-spin" style={{ margin: '0 auto 10px', color: '#ef4444' }} />
                                        Scanning records...
                                    </td>
                                </tr>
                            ) : defaulters.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#16a34a', fontSize: '1.05rem', fontWeight: '600' }}>
                                        <ShieldCheck size={40} style={{ margin: '0 auto 10px', display: 'block', opacity: 0.5 }}/>
                                        All clear! There are no defaulters currently.
                                    </td>
                                </tr>
                            ) : (
                                defaulters.map((record, index) => {
                                    const { days, amount } = calculateFineData(record.dueDate);
                                    
                                    return (
                                        <tr key={record._id} style={{ borderBottom: '1px solid #f1f5f9', background: 'white', transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.background='#fef2f2'} onMouseLeave={e => e.currentTarget.style.background='white'}>
                                            <td style={{ padding: '15px', color: '#64748b', fontWeight: 'bold' }}>{index + 1}</td>
                                            
                                            <td style={{ padding: '15px' }}>
                                                <div style={{ fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '5px' }}><User size={14}/> {record.student?.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Reg: {record.student?.regNo}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{record.student?.branch}</div>
                                            </td>
                                            
                                            <td style={{ padding: '15px' }}>
                                                <div style={{ fontWeight: '700', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '5px' }}><BookOpen size={14}/> {record.book?.title}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>ISBN: {record.book?.isbn}</div>
                                            </td>
                                            
                                            <td style={{ padding: '15px', color: '#b91c1c', fontWeight: '600' }}>
                                                {new Date(record.dueDate).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <span style={{ background: '#fee2e2', color: '#dc2626', padding: '4px 10px', borderRadius: '6px', fontWeight: 'bold', fontSize: '0.85rem' }}>
                                                    {days} Days Late
                                                </span>
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'center', fontSize: '1.1rem', fontWeight: '800', color: '#dc2626' }}>
                                                ₹ {amount}
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'right' }}>
                                                <button 
                                                    onClick={() => handleWaiveFine(record._id, record.student?.name)}
                                                    style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', transition: '0.2s' }}
                                                    title="Provide Fine Relief & Reset Due Date"
                                                >
                                                    <ShieldCheck size={16} /> Waive Fine
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default LibraryFines;
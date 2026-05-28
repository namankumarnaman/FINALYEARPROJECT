import React, { useState, useEffect, useCallback } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { MapPin, Loader2, CreditCard, Coffee, Wrench, CheckCircle, Send, Clock, AlertCircle, Receipt, Download, ArrowRight, Eye, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";

const StudentHostel = () => {
    const { token } = useAuth();
    const navigate = useNavigate(); 
    
    const [hostelStatus, setHostelStatus] = useState("Loading"); 
    const [activeTab, setActiveTab] = useState("menu"); 
    
    const [menuView, setMenuView] = useState("today");
    const [fullMenu, setFullMenu] = useState(null);

    const [distance, setDistance] = useState("");
    const [roomType, setRoomType] = useState("Triple Bed (Shared)"); 
    const [submitting, setSubmitting] = useState(false);

    const [allocationDetails, setAllocationDetails] = useState(null);
    const [myBills, setMyBills] = useState([]); 
    const [todayMenu, setTodayMenu] = useState(null);
    const [myComplaints, setMyComplaints] = useState([]);
    const [hostelColor, setHostelColor] = useState("#0284c7");
    
    const [adminRemark, setAdminRemark] = useState("");
    const [compCategory, setCompCategory] = useState("Electrical");
    const [compDesc, setCompDesc] = useState("");
    const [compSubmitting, setCompSubmitting] = useState(false);

    //  NEW STATE: To show the Bill Invoice Modal
    const [viewBillModal, setViewBillModal] = useState(null);

    const fetchStatusAndData = useCallback(async () => {
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/hostel/my-status", { 
                headers: { Authorization: `Bearer ${token}` } 
            });
            
            setHostelStatus(res.data.status);
            if (res.data.remark) setAdminRemark(res.data.remark);

            if (res.data.status === 'Hosteller' && res.data.details) {
                setAllocationDetails(res.data.details);
                setHostelColor(res.data.details.hostelName === 'Girls Hostel' ? "#ec4899" : "#0284c7");
                
                const headers = { Authorization: `Bearer ${token}` };
                
                const [billsRes, menuRes, fullMenuRes, complaintsRes] = await Promise.all([
                    axios.get("http://127.0.0.1:5000/api/hostel/bills/my-bills", { headers }).catch(() => ({ data: [] })),
                    axios.get("http://127.0.0.1:5000/api/hostel/mess/today", { headers }).catch(() => ({ data: null })),
                    axios.get("http://127.0.0.1:5000/api/hostel/mess/all-student", { headers }).catch(() => ({ data: null })),
                    axios.get("http://127.0.0.1:5000/api/hostel/complaints/my-complaints", { headers }).catch(() => ({ data: [] }))
                ]);

                if (billsRes.data) {
                    setMyBills(Array.isArray(billsRes.data) ? billsRes.data : [billsRes.data]);
                }
                
                if (menuRes.data) setTodayMenu(menuRes.data);
                else setTodayMenu({ breakfast: "Not updated", lunch: "Not updated", snacks: "Not updated", dinner: "Not updated" });
                
                if (fullMenuRes.data) setFullMenu(fullMenuRes.data);

                if (complaintsRes.data) setMyComplaints(Array.isArray(complaintsRes.data) ? complaintsRes.data : []);
            }
        } catch (error) {
            console.error("Error fetching hostel data:", error);
            if(error.response?.status === 401) {
                 setHostelStatus("Unauthorized");
            } else if(error.response?.status === 404) {
                 setHostelStatus("Non-Hosteller");
            } else {
                 setHostelStatus("Error");
            }
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchStatusAndData();
    }, [token, fetchStatusAndData]);

    const handleApplyHostel = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/hostel/apply", 
                { distance: Number(distance), roomPref: roomType }, 
                { headers: { Authorization: `Bearer ${token}` } } 
            );
            setHostelStatus(res.data.status || "Pending"); 
            alert("Your application has been submitted successfully!");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to submit application.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleLodgeComplaint = async (e) => {
        e.preventDefault();
        if(!compDesc.trim()) return;
        setCompSubmitting(true);
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/hostel/complaints", 
                { category: compCategory, description: compDesc },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMyComplaints([res.data.complaint, ...myComplaints]);
            setCompDesc("");
            alert("Complaint lodged successfully!");
        } catch (err) {
            alert("Failed to lodge complaint.");
        } finally {
            setCompSubmitting(false);
        }
    };

    const handleDownloadReceipt = (bill) => {
        alert(`Downloading Receipt for ${bill.month} (Amount: ₹${bill.amount})`);
    };

    const TabButton = ({ id, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(id)}
            style={{
                padding: '10px 18px',
                background: activeTab === id ? hostelColor : '#f1f5f9',
                color: activeTab === id ? 'white' : '#475569',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s ease',
            }}
        >
            <Icon size={18} /> {label}
        </button>
    );

    const currentDayString = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    if (hostelStatus === "Loading") {
        return (
            <DashboardLayout title="My Hostel Profile" role="student">
                <div style={{padding:'100px 20px', display:'flex', flexDirection:'column', alignItems:'center', color: hostelColor}}>
                    <Loader2 className="animate-spin" size={40} />
                    <p style={{marginTop:'15px', fontWeight:'600'}}>Loading Hostel Data...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (hostelStatus === "Unauthorized" || hostelStatus === "Error") {
        return (
            <DashboardLayout title={hostelStatus === "Error" ? "My Hostel Profile" : "Authentication Error"} role="student">
                <div style={{padding:'60px 20px', textAlign:'center', background:'white', borderRadius:'12px', boxShadow:'0 2px 4px rgba(0,0,0,0.05)'}}>
                    <AlertCircle size={50} color="#ef4444" style={{margin:'0 auto'}}/>
                    <h2 style={{color: '#0f172a', margin:'15px 0 10px 0'}}>
                        {hostelStatus === "Error" ? "Failed to load data" : "Session Expired"}
                    </h2>
                    <p style={{color: '#64748b', fontSize:'1.1rem'}}>
                        {hostelStatus === "Error" ? "Please try again later." : "Your secure session is missing or invalid. Please Log Out and log in again."}
                    </p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title={hostelStatus === "Hosteller" ? "Hostel Dashboard" : "Hostel Portal"} role="student">
            
            {/* Eviction Notice Box */}
            {adminRemark && (
                <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '15px 20px', borderRadius: '12px', borderLeft: '5px solid #ef4444', marginBottom: '25px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <AlertCircle size={24} />
                        <div>
                            <strong style={{ display: 'block', fontSize: '0.95rem' }}>Notice from Hostel Admin: Action Required</strong>
                            <span style={{ fontSize: '0.85rem' }}><strong>Remark:</strong> {adminRemark}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Hosteller Active View */}
            {hostelStatus === "Hosteller" && allocationDetails && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ 
                        background: `linear-gradient(135deg, ${hostelColor} 0%, ${hostelColor}cc 100%)`, 
                        color: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <h2 style={{ margin: '0 0 10px 0', fontSize: '1.4rem' }}>Welcome to {allocationDetails.hostelName}</h2>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                    <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>
                                        <strong>Room:</strong> {allocationDetails.roomNumber}
                                    </span>
                                    <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>
                                        <strong>Floor:</strong> {allocationDetails.floor}
                                    </span>
                                    <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>
                                        <strong>Type:</strong> {allocationDetails.capacity === 1 ? 'Single Room' : 'Shared Triple'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', background: 'white', padding: '8px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', width: 'fit-content', flexWrap: 'wrap' }}>
                        <TabButton id="menu" label="Mess Menu" icon={Coffee} />
                        <TabButton id="bills" label="My Bills" icon={CreditCard} />
                        <TabButton id="complaints" label="Complaints" icon={Wrench} />
                    </div>

                    {/* DYNAMIC MESS MENU SECTION */}
                    {activeTab === "menu" && (
                        <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#334155', fontSize: '1.1rem' }}>
                                    <Coffee size={20} color={hostelColor}/> Mess Schedule
                                </h4>
                                
                                <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <div style={{ background: '#f1f5f9', padding: '4px', borderRadius: '8px', display: 'flex', gap: '4px' }}>
                                        <button 
                                            onClick={() => setMenuView("today")} 
                                            style={{ background: menuView === "today" ? 'white' : 'transparent', color: menuView === "today" ? '#0f172a' : '#64748b', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', boxShadow: menuView === "today" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: '0.2s' }}
                                        >
                                            Today
                                        </button>
                                        <button 
                                            onClick={() => setMenuView("week")} 
                                            style={{ background: menuView === "week" ? 'white' : 'transparent', color: menuView === "week" ? '#0f172a' : '#64748b', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', boxShadow: menuView === "week" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: '0.2s' }}
                                        >
                                            Full Week
                                        </button>
                                    </div>

                                    {todayMenu?.effectiveDate && (
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', background: '#f8fafc', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontWeight: '600' }}>
                                            Effective: {new Date(todayMenu.effectiveDate).toLocaleDateString()}
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {menuView === "today" ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', animation: 'fadeIn 0.3s ease' }}>
                                    {['breakfast', 'lunch', 'snacks', 'dinner'].map(meal => (
                                        <div key={meal} style={{ padding: '15px', background: meal==='breakfast'?'#f0f9ff':meal==='lunch'?'#f0fdf4':meal==='snacks'?'#fffbeb':'#fef2f2', borderRadius: '10px', borderLeft: `4px solid ${meal==='breakfast'?'#0ea5e9':meal==='lunch'?'#22c55e':meal==='snacks'?'#f59e0b':'#ef4444'}` }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: meal==='breakfast'?'#0369a1':meal==='lunch'?'#15803d':meal==='snacks'?'#b45309':'#b91c1c' }}>{meal.toUpperCase()}</span>
                                                <span style={{ fontSize: '0.7rem', color: meal==='breakfast'?'#0284c7':meal==='lunch'?'#16a34a':meal==='snacks'?'#d97706':'#dc2626', fontWeight: '600', background: 'white', padding: '2px 6px', borderRadius: '10px' }}>{todayMenu?.timings?.[meal] || "Timings N/A"}</span>
                                            </div>
                                            <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem', color: '#334155', fontWeight: '500' }}>{todayMenu?.[meal] || 'Not updated'}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', animation: 'fadeIn 0.3s ease' }}>
                                    {!fullMenu ? (
                                        <div style={{ padding: '30px', textAlign: 'center', color: '#dc2626', background: '#fef2f2' }}>
                                            <strong><AlertCircle size={20} style={{verticalAlign:'middle', marginRight:'5px'}}/> Unable to load weekly schedule.</strong>
                                        </div>
                                    ) : (
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                            <thead>
                                                <tr style={{ background: '#f8fafc', color: '#475569' }}>
                                                    <th style={{ padding: '12px 15px', borderBottom: '2px solid #e2e8f0' }}>Day</th>
                                                    {['breakfast', 'lunch', 'snacks', 'dinner'].map(meal => (
                                                        <th key={meal} style={{ padding: '12px 15px', borderBottom: '2px solid #e2e8f0', textTransform: 'capitalize' }}>
                                                            {meal} <div style={{fontSize: '0.7rem', fontWeight: 'normal', color: '#94a3b8'}}>{fullMenu?.timings?.[meal] || "N/A"}</div>
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => {
                                                    const isToday = currentDayString === day;
                                                    const dayMenu = fullMenu?.menu?.[day];
                                                    return (
                                                        <tr key={day} style={{ borderBottom: '1px solid #e2e8f0', background: isToday ? '#f0fdf4' : 'white' }}>
                                                            <td style={{ padding: '12px 15px', fontWeight: 'bold', color: isToday ? '#166534' : '#334155' }}>
                                                                {day} {isToday && <span style={{fontSize:'0.65rem', color:'white', background:'#22c55e', padding:'2px 6px', borderRadius:'10px', marginLeft:'6px'}}>Today</span>}
                                                            </td>
                                                            {['breakfast', 'lunch', 'snacks', 'dinner'].map(meal => (
                                                                <td key={meal} style={{ padding: '12px 15px', color: '#475569', fontSize: '0.9rem' }}>{dayMenu?.[meal] || 'Not updated'}</td>
                                                            ))}
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/*  MONTHLY BILLS LIST SECTION */}
                    {activeTab === "bills" && (
                        <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Receipt size={20} color={hostelColor} /> My Hostel Bills
                            </h4>
                            
                            {myBills.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px 10px', color: '#94a3b8' }}>
                                    <CheckCircle size={40} style={{ margin: '0 auto 12px auto', opacity: 0.3 }} />
                                    <p style={{ margin: 0, fontWeight: 'bold' }}>No bills generated yet.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {myBills.map(bill => (
                                        <div key={bill._id} style={{ 
                                            border: '1px solid #e2e8f0', 
                                            background: bill.status === 'Pending' ? '#fff1f2' : '#f8fafc', 
                                            padding: '15px 20px', 
                                            borderRadius: '8px', 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center', 
                                            flexWrap: 'wrap', 
                                            gap: '10px',
                                            borderLeft: `4px solid ${bill.status === 'Pending' ? '#ef4444' : '#10b981'}`
                                        }}>
                                            <div>
                                                <strong style={{ display: 'block', color: bill.status === 'Pending' ? '#b91c1c' : '#334155', fontSize: '1.1rem' }}>
                                                    {bill.month}
                                                </strong>
                                                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                    Amount: <strong style={{color: '#0f172a', fontSize: '1rem'}}>₹{bill.amount}</strong>
                                                </span>
                                            </div>
                                            
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                <span style={{ 
                                                    color: bill.status === 'Pending' ? '#ef4444' : '#16a34a', fontWeight: 'bold', 
                                                    background: bill.status === 'Pending' ? '#fef2f2' : '#dcfce7', padding: '4px 10px', 
                                                    borderRadius: '12px', fontSize: '0.8rem', border: `1px solid ${bill.status === 'Pending' ? '#fca5a5' : '#bbf7d0'}`
                                                }}>
                                                    {bill.status}
                                                </span>
                                                <button 
                                                    onClick={() => setViewBillModal(bill)} 
                                                    style={{ background: hostelColor, color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: '0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                                                >
                                                    <Eye size={16} /> View Bill
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* COMPLAINTS SECTION */}
                    {activeTab === "complaints" && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', alignItems: 'start' }}>
                            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                <h4 style={{ margin: '0 0 15px 0', fontSize:'1.05rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Wrench size={18} color={hostelColor} /> Lodge Maintenance Request
                                </h4>
                                <form onSubmit={handleLodgeComplaint} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#475569', marginBottom: '6px', fontWeight: '600' }}>Issue Category</label>
                                        <select value={compCategory} onChange={e => setCompCategory(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', outline: 'none', background: '#f8fafc' }}>
                                            <option>Electrical</option><option>Plumbing</option><option>Cleaning</option><option>Furniture</option><option>Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#475569', marginBottom: '6px', fontWeight: '600' }}>Description</label>
                                        <textarea placeholder="Please describe the issue in detail..." value={compDesc} onChange={e => setCompDesc(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', minHeight: '100px', fontSize: '0.9rem', resize: 'vertical', outline: 'none', background: '#f8fafc', boxSizing: 'border-box' }} />
                                    </div>
                                    <button type="submit" disabled={compSubmitting} style={{ background: hostelColor, color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s', opacity: compSubmitting ? 0.7 : 1 }}>
                                        {compSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} 
                                        {compSubmitting ? 'Submitting...' : 'Submit Request'}
                                    </button>
                                </form>
                            </div>

                            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', maxHeight:'480px', overflowY:'auto' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px', marginBottom: '15px' }}>
                                    <h4 style={{ margin: 0, fontSize:'1.05rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Clock size={18} color="#64748b" /> Maintenance History
                                    </h4>
                                    <span style={{ fontSize: '0.75rem', background: '#e2e8f0', color: '#475569', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                                        {myComplaints.length} Records
                                    </span>
                                </div>

                                {myComplaints.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '40px 10px', color: '#94a3b8' }}>
                                        <CheckCircle size={40} style={{ margin: '0 auto 12px auto', opacity: 0.3 }} />
                                        <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: '500', color: '#64748b' }}>No recent complaints.</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {myComplaints.map(comp => (
                                            <div key={comp._id} style={{ 
                                                padding: '16px', border: '1px solid #e2e8f0', borderRadius: '10px', 
                                                background: comp.status === 'Resolved' ? '#f8fafc' : 'white', 
                                                borderLeft: `4px solid ${comp.status === 'Pending' ? '#f59e0b' : '#10b981'}`,
                                                transition: 'all 0.2s ease'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569', background: '#e2e8f0', padding: '3px 8px', borderRadius: '6px' }}>
                                                            {comp.category}
                                                        </span>
                                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '500' }}>
                                                            {comp.createdAt ? new Date(comp.createdAt).toLocaleDateString() : 'Recently'}
                                                        </span>
                                                    </div>
                                                    <span style={{ 
                                                        color: comp.status === 'Pending' ? '#d97706' : '#166534', fontWeight: 'bold', 
                                                        background: comp.status === 'Pending' ? '#fef3c7' : '#dcfce7', padding: '3px 10px', 
                                                        borderRadius: '12px', fontSize: '0.7rem' 
                                                    }}>
                                                        {comp.status}
                                                    </span>
                                                </div>
                                                <p style={{ margin: 0, color: '#334155', fontSize: '0.9rem', lineHeight: '1.5' }}>{comp.description || comp.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Non-Hosteller View / Form */}
            {(hostelStatus === "Non-Hosteller" || hostelStatus === "Day Scholar") && (
                <div style={{ width: '100%', background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <div style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{ width: '50px', height: '50px', background: '#e0f2fe', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <MapPin size={26} color="#0284c7" />
                      </div>
                      <div>
                          <h3 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '1.2rem' }}>Request Accommodation</h3>
                          <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Complete the form below to apply for a hostel room.</p>
                      </div>
                  </div>

                  <form onSubmit={handleApplyHostel} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' }}>
                      <div>
                          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>College Distance (in KM)</label>
                          <input type="number" required min="1" value={distance} onChange={(e)=>setDistance(e.target.value)} placeholder="e.g. 150" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background:'#f8fafc', transition: 'border-color 0.2s', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Room Preference</label>
                          <select value={roomType} onChange={(e)=>setRoomType(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', outline: 'none', boxSizing: 'border-box' }}>
                              <option>Single Bed</option><option>Triple Bed (Shared)</option>
                          </select>
                      </div>
                      <button type="submit" disabled={submitting} style={{ padding: '12px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems:'center', gap: '8px', cursor: 'pointer', marginTop: '10px' }}>
                          {submitting ? <Loader2 size={18} className="animate-spin"/> : <Send size={18} />} Submit Request
                      </button>
                  </form>
                </div>
            )}

            {/* Application Under Review */}
            {hostelStatus === "Pending" && (
                <div style={{ width: '100%', background: 'white', borderRadius: '12px', padding: '40px 20px', textAlign: 'center', borderTop: '5px solid #f59e0b', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ width: '60px', height: '60px', background: '#fef3c7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                        <Clock size={30} color="#d97706" />
                    </div>
                    <h2 style={{fontSize: '1.4rem', color: '#0f172a', margin: '0 0 10px 0'}}>Application Under Review</h2>
                    <p style={{ color: '#475569', fontSize:'1rem'}}>Your request has been submitted to the Chief Warden and is currently pending approval.</p>
                </div>
            )}

            {/* Waitlisted Status */}
            {hostelStatus === "Waitlist" && (
                <div style={{ width: '100%', background: 'white', borderRadius: '12px', padding: '40px 20px', textAlign: 'center', borderTop: '5px solid #8b5cf6', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ width: '60px', height: '60px', background: '#ede9fe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                        <Clock size={30} color="#8b5cf6" />
                    </div>
                    <h2 style={{fontSize: '1.4rem', color: '#0f172a', margin: '0 0 10px 0'}}>Waitlisted</h2>
                    <p style={{ color: '#475569', fontSize:'1rem'}}>Hostel is currently full. Your application has been waitlisted.</p>
                </div>
            )}

            {/* Rejected Status */}
            {hostelStatus === "Rejected" && (
                <div style={{ width: '100%', background: 'white', borderRadius: '12px', padding: '40px 20px', textAlign: 'center', borderTop: '5px solid #ef4444', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ width: '60px', height: '60px', background: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                        <AlertCircle size={30} color="#ef4444" />
                    </div>
                    <h2 style={{fontSize: '1.4rem', color: '#0f172a', margin: '0 0 10px 0'}}>Not Eligible</h2>
                    <p style={{ color: '#475569', fontSize:'1rem'}}>Your application does not meet the eligibility criteria or was rejected by admin.</p>
                </div>
            )}

            {/*  BILL INVOICE MODAL */}
            {viewBillModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '450px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        
                        {/* Header */}
                        <div style={{ padding: '20px', background: viewBillModal.status === 'Pending' ? '#fef2f2' : '#f0fdf4', borderBottom: `1px solid ${viewBillModal.status === 'Pending' ? '#fecaca' : '#bbf7d0'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ margin: 0, color: viewBillModal.status === 'Pending' ? '#b91c1c' : '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Receipt size={20} /> Hostel Bill - {viewBillModal.month}
                                </h3>
                            </div>
                            <button onClick={() => setViewBillModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={24} /></button>
                        </div>

                        {/* Body / Breakdown */}
                        <div style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', color: '#475569', fontSize: '0.9rem' }}>
                                <div>
                                    <strong style={{ color: '#0f172a', display: 'block', fontSize: '1rem' }}>{viewBillModal.studentName}</strong>
                                    <span>Room: {viewBillModal.room}</span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ display: 'block' }}>Due Date</span>
                                    <strong style={{ color: '#ef4444' }}>{new Date(viewBillModal.dueDate).toLocaleDateString()}</strong>
                                </div>
                            </div>

                            <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#334155' }}>
                                    <span>Room & Maintenance</span>
                                    <span>₹{viewBillModal.roomRent || 1300}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#334155' }}>
                                    <span>Mess Fee (Base)</span>
                                    <span>₹{viewBillModal.messFee || 3400}</span>
                                </div>
                                
                                {viewBillModal.leaveDays > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#16a34a', fontWeight: '600' }}>
                                        <span>Leave Exemption ({viewBillModal.leaveDays} Days)</span>
                                        <span>- ₹{Math.round(((viewBillModal.messFee || 3400) / 30) * viewBillModal.leaveDays)}</span>
                                    </div>
                                )}
                                
                                {viewBillModal.fines > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#dc2626', fontWeight: '600' }}>
                                        <span>Fines / Additions</span>
                                        <span>+ ₹{viewBillModal.fines}</span>
                                    </div>
                                )}

                                <div style={{ marginTop: '5px', borderTop: '2px dashed #cbd5e1', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>Net Payable</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: '800', color: hostelColor }}>₹{viewBillModal.amount}</span>
                                </div>
                            </div>

                            {viewBillModal.remarks && (
                                <div style={{ marginTop: '15px', fontSize: '0.85rem', color: '#64748b' }}>
                                    <strong>Admin Note:</strong> {viewBillModal.remarks}
                                </div>
                            )}
                        </div>

                        {/* Footer Actions */}
                        <div style={{ padding: '20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                            {viewBillModal.status === 'Pending' ? (
                                <button 
                                    onClick={() => navigate('/student/fees')} 
                                    style={{ width: '100%', background: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 4px 6px rgba(239,68,68,0.3)' }}
                                >
                                    Pay on Fees Portal <ArrowRight size={18} />
                                </button>
                            ) : (
                                <button 
                                    onClick={() => handleDownloadReceipt(viewBillModal)} 
                                    style={{ width: '100%', background: 'white', color: '#0284c7', border: '1px solid #0284c7', padding: '12px', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                >
                                    <Download size={18} /> Download Receipt
                                </button>
                            )}
                        </div>

                    </div>
                </div>
            )}

            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default StudentHostel;
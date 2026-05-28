import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    Search, CheckCircle, AlertCircle, Receipt, PlusCircle, 
    Settings, Edit, Calculator, X, Save, User, Building, Loader2, Users
} from "lucide-react";

const HostelBills = () => {
    const { token } = useAuth();
    
    // --- DYNAMIC STATES ---
    const [activeTab, setActiveTab] = useState("Boys Hostel"); // Toggle between Boys and Girls
    const [bills, setBills] = useState([]);
    const [allottedStudents, setAllottedStudents] = useState([]); // Room allotted students fetch karne ke liye
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // Billing Rates Configuration
    const [baseRates, setBaseRates] = useState({ roomRent: 1300, messFee: 3400 });
    const [showSettings, setShowSettings] = useState(false);

    // Manual Generation / Editing Modal
    const [showManualModal, setShowManualModal] = useState(false);
    const [editingBill, setEditingBill] = useState(null); 
    const [searchInput, setSearchInput] = useState(""); // 🌟 Naya state auto-fill ke liye
    const [manualForm, setManualForm] = useState({
        studentId: "", studentName: "", rollNo: "", room: "", 
        month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }), 
        leaveDays: 0, fines: 0, remarks: ""
    });

    const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

    // --- FETCH DATA FROM DATABASE ---
    const fetchBillsAndStudents = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const headers = { Authorization: `Bearer ${token}` };

            // 1. Fetch Bills for Active Tab
            const billsRes = await axios.get(`${API_URL}/hostel/bills/admin/all?hostelType=${activeTab}`, { headers });
            setBills(billsRes.data.bills || []);

            // 2. 🌟 FIX: Fetch Allotted Students from Applications (Same as HostelRecords)
            const appRes = await axios.get(`${API_URL}/hostel/applications`, { headers });
            
            const targetGender = activeTab === 'Boys Hostel' ? 'Male' : 'Female';
            
            // Filter only Approved students matching the tab's gender
            const validStudents = appRes.data
                .filter(app => app.status === 'Approved' && app.student?.gender === targetGender)
                .map(app => ({
                    _id: app.student._id,
                    name: app.student.name,
                    regNo: app.student.regNo,
                    rollNo: app.student.rollNo || app.student.regNo,
                    roomNumber: app.allocatedRoom
                }));
                
            setAllottedStudents(validStudents);

        } catch (err) {
            console.error("Error fetching data", err);
            setError("Failed to fetch data from database. Please check connection.");
        } finally {
            setLoading(false);
        }
    }, [activeTab, token, API_URL]);

    useEffect(() => {
        if (token) fetchBillsAndStudents();
    }, [fetchBillsAndStudents, token]);

    // --- ACTIONS ---
    const handleMarkPaid = async (id) => {
        if (!window.confirm("Mark this bill as PAID manually? This will instantly reflect on the student's portal.")) return;
        try {
            await axios.put(`${API_URL}/hostel/bills/${id}/pay`, {}, { headers: { Authorization: `Bearer ${token}` } });
            setBills(bills.map(b => b._id === id ? { ...b, status: 'Paid' } : b));
            alert("Bill marked as Paid successfully!");
        } catch (error) {
            alert("Failed to update status in database.");
        }
    };

    // Bulk Generate based on allotted rooms in database
    const handleBulkGenerate = async () => {
        const monthStr = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
        
        if (allottedStudents.length === 0) {
            alert(`No students are currently allotted in ${activeTab}. Allocate rooms first!`);
            return;
        }

        if(window.confirm(`Generate ${monthStr} bills for ${allottedStudents.length} active students in ${activeTab}?\n\nBase Calculation:\nRoom + Maint.: ₹${baseRates.roomRent}\nMess Fee: ₹${baseRates.messFee}\nTotal Base: ₹${baseRates.roomRent + baseRates.messFee}`)) {
            try {
                setLoading(true);
                await axios.post(`${API_URL}/hostel/bills/bulk-generate`, {
                    hostelType: activeTab,
                    month: monthStr,
                    baseRoomRent: baseRates.roomRent,
                    baseMessFee: baseRates.messFee,
                    dueDate: new Date(new Date().setDate(new Date().getDate() + 15)) // 15 days from today
                }, { headers: { Authorization: `Bearer ${token}` } });
                
                alert("Bulk Bills generated successfully! Available on student portals.");
                fetchBillsAndStudents(); // Refresh table
            } catch (error) {
                alert(error.response?.data?.message || "Failed to generate bulk bills.");
            } finally {
                setLoading(false);
            }
        }
    };

    // --- MANUAL ADJUSTMENT / GENERATION LOGIC ---
    const openManualModal = (bill = null) => {
        setSearchInput(""); // Reset search on open
        if (bill) {
            setEditingBill(bill);
            setManualForm({
                studentId: bill.studentId || "", studentName: bill.studentName, rollNo: bill.rollNo, room: bill.room, 
                month: bill.month, leaveDays: bill.leaveDays || 0, fines: bill.fines || 0, remarks: bill.remarks || ""
            });
        } else {
            setEditingBill(null);
            setManualForm({
                studentId: "", studentName: "", rollNo: "", room: "", 
                month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }), 
                leaveDays: 0, fines: 0, remarks: ""
            });
        }
        setShowManualModal(true);
    };

    // 🌟 SMART SEARCH: Auto-fill form when typing Reg No, Roll No, or Name
    const handleStudentSearch = (e) => {
        const val = e.target.value;
        setSearchInput(val);
        
        // Find exact match from datalist
        const student = allottedStudents.find(s => s.regNo === val || s.rollNo === val || s.name === val);
        
        if (student) {
            setManualForm(prev => ({
                ...prev,
                studentId: student._id,
                studentName: student.name,
                rollNo: student.regNo,
                room: student.roomNumber
            }));
        } else {
            // Reset if no match
            setManualForm(prev => ({
                ...prev,
                studentId: "",
                studentName: "",
                rollNo: "",
                room: ""
            }));
        }
    };

    // Live Calculation Logic (30 days cycle)
    const messPerDay = baseRates.messFee / 30;
    const leaveDeduction = Math.round(manualForm.leaveDays * messPerDay);
    const netPayable = baseRates.roomRent + baseRates.messFee - leaveDeduction + Number(manualForm.fines);

    const saveManualBill = async (e) => {
        e.preventDefault();
        if (!manualForm.studentName || !manualForm.studentId) return alert("Please select a valid student from the list!");

        try {
            const billData = {
                studentId: manualForm.studentId,
                studentName: manualForm.studentName,
                rollNo: manualForm.rollNo,
                room: manualForm.room,
                hostelName: activeTab,
                month: manualForm.month,
                roomRent: baseRates.roomRent,
                messFee: baseRates.messFee,
                leaveDays: manualForm.leaveDays,
                fines: Number(manualForm.fines),
                amount: netPayable,
                status: 'Pending',
                dueDate: new Date(new Date().setDate(new Date().getDate() + 15)),
                remarks: manualForm.remarks
            };

            if (editingBill) {
                await axios.put(`${API_URL}/hostel/bills/${editingBill._id}`, billData, { headers: { Authorization: `Bearer ${token}` } });
                alert("Bill adjusted and updated in database!");
            } else {
                await axios.post(`${API_URL}/hostel/bills/manual`, billData, { headers: { Authorization: `Bearer ${token}` } });
                alert("Manual Bill generated successfully!");
            }
            setShowManualModal(false);
            fetchBillsAndStudents(); // Refresh Table
        } catch (error) {
            alert("Failed to save bill. Please try again.");
        }
    };

    // --- FILTERS ---
    const filteredBills = bills.filter(b => {
        const matchesSearch = b.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) || b.rollNo?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "All" || b.status === statusFilter;
        return matchesSearch && matchesStatus;
    });
    
    const totalDue = bills.filter(b => b.status === 'Pending').reduce((acc, curr) => acc + curr.amount, 0);

    const TabButton = ({ id, label }) => (
        <button
            onClick={() => setActiveTab(id)}
            style={{
                flex: 1, padding: '12px 20px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer',
                background: activeTab === id ? (id === 'Boys Hostel' ? '#0284c7' : '#ec4899') : 'white',
                color: activeTab === id ? 'white' : '#64748b',
                border: 'none', borderBottom: activeTab === id ? 'none' : '2px solid #e2e8f0',
                transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                borderRadius: activeTab === id ? '8px 8px 0 0' : '0'
            }}
        >
            <Building size={20}/> {label}
        </button>
    );

    return (
        <DashboardLayout title="Hostel Fee & Mess Bills" role="hostel">
            
            {/* TABS FOR HOSTELS */}
            <div style={{ display: 'flex', marginBottom: '20px', background: 'transparent' }}>
                <TabButton id="Boys Hostel" label="Boys Hostel" />
                <TabButton id="Girls Hostel" label="Girls Hostel" />
            </div>

            {error && (
                <div style={{ padding: '12px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <AlertCircle size={20}/> {error}
                </div>
            )}

            {/* --- TOP HEADER & STATS --- */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderLeft: `4px solid ${activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ background: activeTab === 'Boys Hostel' ? '#e0f2fe' : '#fce7f3', padding: '15px', borderRadius: '50%', color: activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899' }}><Receipt size={28} /></div>
                    <div>
                        <h3 style={{ fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>₹ {totalDue.toLocaleString()}</h3>
                        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Pending Dues ({activeTab})</span>
                    </div>
                </div>

                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <button onClick={handleBulkGenerate} disabled={loading} style={{ flex: 1, background: activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}>
                        <PlusCircle size={18} /> Bulk Generate
                    </button>
                    <button onClick={() => openManualModal(null)} style={{ flex: 1, background: '#f8fafc', color: '#0f172a', border: '1px solid #cbd5e1', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                        <User size={18} /> Single Bill
                    </button>
                    <button onClick={() => setShowSettings(true)} style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '12px', borderRadius: '8px', cursor: 'pointer' }} title="Configure Base Rates">
                        <Settings size={18} />
                    </button>
                </div>
            </div>

            {/* --- INFO BANNER (To show allotted students count) --- */}
            {!loading && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px 15px', borderRadius: '8px', color: '#166534', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontWeight: '600', fontSize: '0.9rem' }}>
                    <Users size={18} /> Currently {allottedStudents.length} students are allotted rooms in {activeTab}.
                </div>
            )}

            {/* --- BILLING TABLE --- */}
            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Receipt size={24} color={activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'} /> {activeTab} Records
                    </h4>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', color: '#475569', fontWeight: '600' }}>
                            <option value="All">All Status</option>
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                        </select>
                        <div style={{ position: 'relative', width: '250px' }}>
                            <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                            <input type="text" placeholder="Search Student..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>
                    </div>
                </div>

                <div style={{ overflowX: 'auto', padding: '20px' }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px', color: '#64748b' }}>
                            <Loader2 className="animate-spin" size={30} /> <span style={{marginLeft: '10px'}}>Fetching live database records...</span>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: activeTab === 'Boys Hostel' ? '#f0f9ff' : '#fce7f3', color: activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899', borderBottom: `2px solid ${activeTab === 'Boys Hostel' ? '#0284c7' : '#ec4899'}` }}>
                                    <th style={{ padding: '15px', width: '60px' }}>Sl. No.</th>
                                    <th style={{ padding: '15px' }}>Student Info</th>
                                    <th style={{ padding: '15px' }}>Bill Details</th>
                                    <th style={{ padding: '15px', textAlign: 'left' }}>Breakdown</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Net Amount</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Status</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBills.length === 0 ? <tr><td colSpan="7" style={{textAlign:'center', padding:'40px', color:'#64748b'}}>No bills generated for {activeTab} yet. Click "Bulk Generate" to create.</td></tr> :
                                filteredBills.map((bill, index) => (
                                    <tr key={bill._id} style={{ borderBottom: '1px solid #e2e8f0', background: bill.status === 'Paid' ? '#fafafa' : 'white' }}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: '#64748b' }}>
                                            {index + 1}
                                        </td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ fontWeight: '700', color: '#334155' }}>{bill.studentName}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Roll: {bill.rollNo} | Room: {bill.room}</div>
                                        </td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ fontWeight: '600', color: '#0f172a' }}>{bill.month}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#ef4444', fontWeight: 'bold' }}>Due: {new Date(bill.dueDate).toLocaleDateString()}</div>
                                        </td>
                                        <td style={{ padding: '15px', fontSize: '0.8rem', color: '#475569', lineHeight: '1.4' }}>
                                            <div>Room + Maint: ₹{bill.roomRent || baseRates.roomRent}</div>
                                            <div>Base Mess: ₹{bill.messFee || baseRates.messFee}</div>
                                            {bill.leaveDays > 0 && <div style={{color: '#16a34a', fontWeight:'600'}}>Leaves ({bill.leaveDays}d): -₹{Math.round(bill.leaveDays * ((bill.messFee || baseRates.messFee)/30))}</div>}
                                            {bill.fines > 0 && <div style={{color: '#dc2626', fontWeight:'600'}}>Fines: +₹{bill.fines}</div>}
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'center', fontWeight: 'bold', color: '#0f172a', fontSize: '1.1rem' }}>
                                            ₹ {bill.amount}
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            <span style={{ background: bill.status === 'Paid' ? '#dcfce7' : '#fee2e2', color: bill.status === 'Paid' ? '#16a34a' : '#dc2626', padding: '4px 10px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '600' }}>
                                                {bill.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            {bill.status === 'Pending' ? (
                                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                    <button onClick={() => openManualModal(bill)} style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '6px', borderRadius: '6px', cursor: 'pointer' }} title="Edit / Adjust Bill">
                                                        <Edit size={16} />
                                                    </button>
                                                    <button onClick={() => handleMarkPaid(bill._id)} style={{ background: '#16a34a', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                        <CheckCircle size={14} /> Paid
                                                    </button>
                                                </div>
                                            ) : (
                                                <span style={{ color: '#16a34a', fontWeight: 'bold', fontSize: '0.85rem' }}>Settled ✓</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* --- GLOBAL RATES CONFIGURATION MODAL --- */}
            {showSettings && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><Settings size={20} color="#0284c7" /> Base Rates Configuration</h3>
                            <button onClick={() => setShowSettings(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '20px' }}>These rates will apply to the bulk generation for {activeTab}.</p>
                        
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', fontWeight: '600', fontSize: '0.9rem', marginBottom: '5px' }}>Monthly Room + Maintenance Fee (₹)</label>
                            <input type="number" value={baseRates.roomRent} onChange={(e)=>setBaseRates({...baseRates, roomRent: Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>
                        <div style={{ marginBottom: '25px' }}>
                            <label style={{ display: 'block', fontWeight: '600', fontSize: '0.9rem', marginBottom: '5px' }}>Monthly Mess Fee (₹)</label>
                            <input type="number" value={baseRates.messFee} onChange={(e)=>setBaseRates({...baseRates, messFee: Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>
                        <button onClick={() => { alert('Rates Updated!'); setShowSettings(false); }} style={{ width: '100%', background: '#0284c7', color: 'white', padding: '12px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                            Save Rates
                        </button>
                    </div>
                </div>
            )}

            {/* --- MANUAL ADJUSTMENT & GENERATION MODAL --- */}
            {showManualModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
                    <div style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '700px', display: 'flex', flexDirection: 'column', maxHeight: '90vh', overflow: 'hidden' }}>
                        
                        <div style={{ padding: '20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
                                <Calculator size={22} color="#0284c7"/> 
                                {editingBill ? `Adjust Bill: ${editingBill.studentName}` : `Generate Single Bill (${activeTab})`}
                            </h3>
                            <button onClick={() => setShowManualModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={24} color="#64748b" /></button>
                        </div>

                        <div style={{ padding: '20px', overflowY: 'auto', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                            <form id="manualForm" onSubmit={saveManualBill} style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                
                                {/* 🌟 Smart Search for Allotted Students */}
                                {!editingBill ? (
                                    <>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                                                Search Allotted Student
                                                <span style={{ fontSize: '0.7rem', color: '#0ea5e9' }}>Type Reg No / Roll No</span>
                                            </label>
                                            
                                            <input 
                                                list="allotted-students"
                                                placeholder="Start typing Reg No, Roll No, or Name..."
                                                value={searchInput}
                                                onChange={handleStudentSearch}
                                                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', marginTop: '5px' }}
                                            />
                                            
                                            <datalist id="allotted-students">
                                                {allottedStudents.map(student => (
                                                    <option key={student._id} value={student.regNo}>
                                                        {student.name} - Room {student.roomNumber}
                                                    </option>
                                                ))}
                                            </datalist>
                                        </div>

                                        {/* Auto-filled Read Only inputs */}
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8' }}>Student Name</label>
                                                <input type="text" readOnly value={manualForm.studentName} placeholder="Auto-filled" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f1f5f9', color: '#334155', fontWeight: '600' }} />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8' }}>Room No.</label>
                                                <input type="text" readOnly value={manualForm.room} placeholder="Auto-filled" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f1f5f9', color: '#334155', fontWeight: '600' }} />
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    // If editing, show read only info
                                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                        <strong style={{ display: 'block', color: '#334155' }}>{manualForm.studentName}</strong>
                                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Roll: {manualForm.rollNo} | Room: {manualForm.room}</span>
                                    </div>
                                )}

                                <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '15px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0f172a' }}>Approved Leave Days (Medical / Official)</label>
                                    <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '2px 0 8px 0' }}>Mess fee will be deducted for these days.</p>
                                    <input type="number" min="0" max="30" value={manualForm.leaveDays} onChange={(e)=>setManualForm({...manualForm, leaveDays: Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0f172a' }}>Additional Fines / Arrears (₹)</label>
                                    <input type="number" min="0" value={manualForm.fines} onChange={(e)=>setManualForm({...manualForm, fines: Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Remarks (Visible to Student)</label>
                                    <textarea rows="2" value={manualForm.remarks} onChange={(e)=>setManualForm({...manualForm, remarks: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'vertical' }} placeholder="e.g., Medical leave exemption applied." />
                                </div>
                            </form>

                            {/* Live Calculation Panel */}
                            <div style={{ flex: '1 1 250px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                                <h4 style={{ margin: '0 0 15px 0', color: '#0369a1', borderBottom: '1px solid #bae6fd', paddingBottom: '10px' }}>Bill Calculation</h4>
                                
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: '#334155' }}>
                                    <span>Room & Maint.</span>
                                    <span>₹ {baseRates.roomRent}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: '#334155' }}>
                                    <span>Mess Fee (Base)</span>
                                    <span>₹ {baseRates.messFee}</span>
                                </div>
                                
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: '#16a34a', fontWeight: '600' }}>
                                    <span>Leave Exemption ({manualForm.leaveDays} Days)</span>
                                    <span>- ₹ {leaveDeduction}</span>
                                </div>
                                
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: '#dc2626', fontWeight: '600' }}>
                                    <span>Fines / Additions</span>
                                    <span>+ ₹ {manualForm.fines || 0}</span>
                                </div>

                                <div style={{ marginTop: 'auto', borderTop: '2px dashed #7dd3fc', paddingTop: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>Net Payable</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0284c7' }}>₹ {netPayable}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button onClick={() => setShowManualModal(false)} style={{ background: 'white', color: '#475569', border: '1px solid #cbd5e1', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
                            <button type="submit" form="manualForm" disabled={loading} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {loading ? <Loader2 className="animate-spin" size={18}/> : <Save size={18} />} {editingBill ? 'Update Bill' : 'Save Bill'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default HostelBills;
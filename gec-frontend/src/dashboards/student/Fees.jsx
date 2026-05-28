import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    CreditCard, Clock, IndianRupee, Home, AlertCircle, 
    Lock, BookOpen, Loader2, Receipt, Download
} from "lucide-react";

const Fees = () => {
    const { token, user } = useAuth(); // Logged-in student details
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    
    // --- DYNAMIC DATA STATES ---
    const [pendingHostelBills, setPendingHostelBills] = useState([]);
    const [libraryFineAmount, setLibraryFineAmount] = useState(0);
    const [studentProfile, setStudentProfile] = useState({});
    const [paymentHistory, setPaymentHistory] = useState([]); 

    // --- SELECTION STATES FOR GENERAL FEES ---
    const [selectedCategory, setSelectedCategory] = useState("General");
    const [isPayingAnnual, setIsPayingAnnual] = useState(false);
    const [isPayingExam, setIsPayingExam] = useState(false); 
    const [isPayingLibraryFine, setIsPayingLibraryFine] = useState(false);
    const [backPaperFee, setBackPaperFee] = useState("");
    const [miscFee, setMiscFee] = useState("");

    // FIXED FEES
    const developmentFee = 2500;
    const tuitionFee = 120;
    const [examFeeRate, setExamFeeRate] = useState(3700);
    const [generalTotal, setGeneralTotal] = useState(0);

    const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

    useEffect(() => {
        const fetchDues = async () => {
            setLoading(true);
            try {
                const headers = { Authorization: `Bearer ${token}` };
                
                // Fetch student profile, hostel bills, library fines, AND Payment History
                const [profileRes, hostelBillsRes, libraryFinesRes, historyRes] = await Promise.all([
                    axios.get(`${API_URL}/student/profile`, { headers }).catch(() => ({ data: user })),
                    axios.get(`${API_URL}/hostel/bills/my-bills`, { headers }).catch(() => ({ data: [] })),
                    axios.get(`${API_URL}/library/my-dues`, { headers }).catch(() => ({ data: { fine: 0 } })),
                    axios.get(`${API_URL}/finance/my-transactions`, { headers }).catch(() => ({ data: [] })) 
                ]);

                const profileData = profileRes.data || user;
                setStudentProfile(profileData);
                
                if (profileData?.category) {
                    setSelectedCategory(profileData.category);
                }
                
                // Set pending hostel bills
                const allBills = Array.isArray(hostelBillsRes.data) ? hostelBillsRes.data : [];
                setPendingHostelBills(allBills.filter(b => b.status === 'Pending'));

                // Set Library Fines
                const fine = libraryFinesRes.data?.fine || 0;
                setLibraryFineAmount(fine);
                if (fine > 0) setIsPayingLibraryFine(true);

                // Set Payment History
                setPaymentHistory(Array.isArray(historyRes.data) ? historyRes.data : []);

            } catch (err) {
                console.error("Failed to load dues:", err);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchDues();
    }, [token, user, API_URL]);

    // EXAM FEE CALCULATION
    useEffect(() => {
        if (selectedCategory === "SC/ST") {
            setExamFeeRate(700);
        } else {
            setExamFeeRate(3700);
        }
    }, [selectedCategory]);

    // Calculate General Portal Total
    useEffect(() => {
        let total = 0;
        if (isPayingAnnual) total += (developmentFee + tuitionFee);
        if (isPayingExam) total += examFeeRate;
        if (isPayingLibraryFine) total += Number(libraryFineAmount);
        total += Number(backPaperFee || 0);
        total += Number(miscFee || 0);
        setGeneralTotal(total);
    }, [isPayingAnnual, isPayingExam, isPayingLibraryFine, examFeeRate, backPaperFee, miscFee, libraryFineAmount]);

    // --- CENTRAL PAYMENT HANDLER ---
    const processPayment = async (paymentData) => {
        setProcessing(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1500)); // Mock delay
            await axios.post(`${API_URL}/finance/pay`, paymentData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Payment Successful! Receipt generated.");
            window.location.reload(); 
        } catch (error) {
            console.error("Payment Error:", error);
            alert("Payment failed. Make sure Backend API is running properly.");
        } finally {
            setProcessing(false);
        }
    };

    // Pay Specific Hostel Bill
    const handlePayHostelBill = (bill) => {
        if(!window.confirm(`Proceed to pay ₹${bill.amount} for Hostel Dues?`)) return;
        processPayment({
            feeType: "Hostel Fee",
            amount: bill.amount,
            relatedId: bill._id, 
            month: bill.month
        });
    };

    // Pay General Selected Fees
    const handlePayGeneralFee = () => {
        if(!window.confirm(`Proceed to pay ₹${generalTotal}?`)) return;
        
        const breakdown = [];
        if (isPayingAnnual) { breakdown.push({ type: "Development Fee", amount: developmentFee }); breakdown.push({ type: "Tuition Fee", amount: tuitionFee }); }
        if (isPayingExam) breakdown.push({ type: "Examination Fee", amount: examFeeRate });
        if (isPayingLibraryFine) breakdown.push({ type: "Library Fine", amount: libraryFineAmount });
        if (backPaperFee) breakdown.push({ type: "Back Paper Fee", amount: Number(backPaperFee) });
        if (miscFee) breakdown.push({ type: "Miscellaneous Fee", amount: Number(miscFee) });

        processPayment({
            feeType: "General Fees",
            amount: generalTotal,
            breakdown: breakdown 
        });
    };

    // Download Receipt Handler
    const handleDownloadReceipt = (txn) => {
        alert(`Downloading receipt for TXN: ${txn.id} (₹${txn.amount})`);
        // Future scope: React-pdf ya jsPDF library use karke PDF generate karna
    };

    if (loading) return <DashboardLayout title="Payment & Fees" role="student"><div style={{textAlign:'center', padding:'50px'}}><Loader2 className="animate-spin" size={40} color="#0284c7" style={{margin:'0 auto'}}/><p>Loading Dues...</p></div></DashboardLayout>;

    return (
        <DashboardLayout title="Payment & Fees" role="student">
            
            {libraryFineAmount > 0 && (
                <div style={{ marginBottom: '20px', padding: '12px 20px', background: '#fef2f2', borderLeft: '4px solid #ef4444', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', color: '#b91c1c', fontWeight: '600' }}>
                    <BookOpen size={20} /> Library fine of ₹{libraryFineAmount} has been auto-added to your portal. Please clear it today.
                </div>
            )}

            {pendingHostelBills.length > 0 && (
                <div style={{ marginBottom: '20px', padding: '12px 20px', background: '#fffbeb', borderLeft: '4px solid #f59e0b', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', color: '#b45309', fontWeight: '600' }}>
                    <AlertCircle size={20} /> You have {pendingHostelBills.length} Pending Hostel Invoice(s)! Please clear them to avoid late fines.
                </div>
            )}

            {/* 2-COLUMN LAYOUT */}
            <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                
                {/* ========================================= */}
                {/* LEFT COLUMN: MAIN PAYMENT AREA */}
                {/* ========================================= */}
                <div style={{ flex: '1.5', minWidth: '350px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* SECTION 1: ACTIVE INVOICES (HOSTEL BILL) - ALWAYS ON TOP */}
                    {pendingHostelBills.map(bill => (
                        <div key={bill._id} className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid #fee2e2', borderTop: '4px solid #ef4444' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                                <div>
                                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Home size={20} color="#ef4444" /> Hostel & Mess Bill ({bill.month})
                                    </h4>
                                    <span style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '5px', display: 'inline-block' }}>Room: {bill.room}</span>
                                </div>
                                <span style={{ background: '#fef2f2', color: '#ef4444', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid #fecaca' }}>UNPAID</span>
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
                                <div style={{ flex: '1', minWidth: '120px' }}>
                                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '3px' }}>Base Total</span>
                                    <strong style={{ color: '#334155', fontSize: '0.95rem' }}>₹{bill.roomRent + bill.messFee}</strong>
                                </div>
                                <div style={{ flex: '1', minWidth: '150px' }}>
                                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '3px' }}>Deductions/Fines</span>
                                    <strong style={{ color: '#334155', fontSize: '0.95rem' }}>-₹{bill.leaveDays > 0 ? 'Calculated' : 0} / +₹{bill.fines}</strong>
                                </div>
                                <div style={{ flex: '1', minWidth: '120px' }}>
                                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '3px' }}>Due Date</span>
                                    <strong style={{ color: '#ef4444', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <Clock size={14} /> {new Date(bill.dueDate).toLocaleDateString()}
                                    </strong>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Total Amount Due</span>
                                    <h2 style={{ margin: 0, color: '#ef4444', fontSize: '1.8rem' }}>₹ {bill.amount}</h2>
                                </div>
                                <button onClick={() => handlePayHostelBill(bill)} disabled={processing} style={{ padding: '12px 25px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', display: 'flex', gap: '10px', alignItems: 'center', cursor: 'pointer', boxShadow: '0 4px 6px rgba(239, 68, 68, 0.2)', transition: '0.3s', opacity: processing ? 0.7 : 1 }}>
                                    {processing ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />} Pay ₹{bill.amount} Now
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* SECTION 2: GENERAL FEE COLLECTION PORTAL */}
                    <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, color: '#1e293b' }}>
                                <IndianRupee size={20} color="#0284c7" /> General Fee Portal
                            </h4>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '25px' }}>
                            <div style={{gridColumn: '1 / -1'}}>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Branch</label>
                                <div style={{ width: '100%', padding: '10px', borderRadius: '6px', background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#475569', fontWeight: '600' }}>
                                    <Lock size={14} style={{display:'inline', marginRight:'5px'}}/> {studentProfile?.branch || 'N/A'}
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Semester</label>
                                <div style={{ width: '100%', padding: '10px', borderRadius: '6px', background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#475569', fontWeight: '600' }}>
                                    <Lock size={14} style={{display:'inline', marginRight:'5px'}}/> Sem {studentProfile?.semester || '-'}
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Category</label>
                                <select 
                                    value={selectedCategory} 
                                    onChange={(e) => setSelectedCategory(e.target.value)} 
                                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', background: 'white', color: '#0f172a', fontWeight: '600', cursor: 'pointer' }}
                                >
                                    <option value="General">General</option>
                                    <option value="OBC">OBC</option>
                                    <option value="SC/ST">SC/ST</option>
                                </select>
                            </div>
                        </div>

                        {/* Smart Fee Breakdown Section */}
                        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                            <h5 style={{ margin: '0 0 15px 0', color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>Select Fees to Pay</h5>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                
                                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <input type="checkbox" checked={isPayingExam} onChange={(e)=>setIsPayingExam(e.target.checked)} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                                        <span style={{ color: '#475569', fontWeight: '600' }}>Semester Examination Fee <span style={{fontSize: '0.75rem', color: '#94a3b8'}}>({selectedCategory})</span></span>
                                    </div>
                                    <strong style={{ color: isPayingExam ? '#1e293b' : '#cbd5e1' }}>₹ {examFeeRate}</strong>
                                </label>

                                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <input type="checkbox" checked={isPayingAnnual} onChange={(e)=>setIsPayingAnnual(e.target.checked)} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ color: '#475569', fontWeight: '600' }}>Development Fee & Tuition Fee</span>
                                            <small style={{ color: '#94a3b8' }}>(₹{developmentFee} + ₹{tuitionFee})</small>
                                        </div>
                                    </div>
                                    <strong style={{ color: isPayingAnnual ? '#1e293b' : '#cbd5e1' }}>₹ {developmentFee + tuitionFee}</strong>
                                </label>

                                {/* LIBRARY FINE */}
                                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: libraryFineAmount > 0 ? 'pointer' : 'not-allowed', background: isPayingLibraryFine ? '#fef2f2' : 'transparent', padding: isPayingLibraryFine ? '10px' : '0', borderRadius: '8px', border: isPayingLibraryFine ? '1px dashed #fca5a5' : 'none', transition: '0.3s' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <input type="checkbox" checked={isPayingLibraryFine} disabled={libraryFineAmount === 0} onChange={(e)=>setIsPayingLibraryFine(e.target.checked)} style={{ width: '18px', height: '18px', cursor: libraryFineAmount > 0 ? 'pointer' : 'not-allowed' }} />
                                        <span style={{ color: isPayingLibraryFine ? '#ef4444' : '#475569', fontWeight: '600' }}>Library Dues & Fines</span>
                                    </div>
                                    <strong style={{ color: libraryFineAmount > 0 ? '#ef4444' : '#cbd5e1' }}>₹ {libraryFineAmount}</strong>
                                </label>

                                {/* Manual Inputs for Back Paper & Misc */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
                                    <span style={{ color: '#475569', fontWeight: '500' }}>Back Paper Fee (If any)</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <span style={{ color: '#94a3b8' }}>₹</span>
                                        <input type="number" placeholder="0" min="0" value={backPaperFee} onChange={(e)=>setBackPaperFee(e.target.value)} style={{ width: '80px', padding: '5px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', textAlign: 'right' }} />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: '#475569', fontWeight: '500' }}>Miscellaneous Fee (If any)</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <span style={{ color: '#94a3b8' }}>₹</span>
                                        <input type="number" placeholder="0" min="0" value={miscFee} onChange={(e)=>setMiscFee(e.target.value)} style={{ width: '80px', padding: '5px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', textAlign: 'right' }} />
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingTop: '15px', borderTop: '2px dashed #94a3b8' }}>
                                <span style={{ color: '#0f172a', fontWeight: '800', fontSize: '1.2rem' }}>Total Payable</span>
                                <strong style={{ color: '#16a34a', fontSize: '1.6rem' }}>₹ {generalTotal}</strong>
                            </div>
                        </div>

                        <button onClick={handlePayGeneralFee} disabled={generalTotal === 0 || processing} style={{ width: '100%', marginTop: '20px', padding: '15px', background: generalTotal === 0 ? '#94a3b8' : '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center', cursor: generalTotal === 0 ? 'not-allowed' : 'pointer', transition: '0.3s', boxShadow: generalTotal > 0 ? '0 4px 6px rgba(16, 185, 129, 0.2)' : 'none' }}>
                            {processing ? <Loader2 size={20} className="animate-spin" /> : <CreditCard size={20} />} 
                            {generalTotal === 0 ? "Select a fee to pay" : `Pay Portal Fee ₹ ${generalTotal}`}
                        </button>
                    </div>
                </div>

                {/* ========================================= */}
                {/* RIGHT COLUMN: PAYMENT HISTORY */}
                {/* ========================================= */}
                <div style={{ flex: '1', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, color: '#1e293b' }}>
                                <Receipt size={20} color="#0284c7" /> Payment History
                            </h4>
                            <span style={{ fontSize: '0.8rem', background: '#f1f5f9', padding: '2px 8px', borderRadius: '12px', color: '#64748b', fontWeight: 'bold' }}>
                                {paymentHistory.length} Records
                            </span>
                        </div>

                        {paymentHistory.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#94a3b8' }}>
                                <AlertCircle size={30} style={{ margin: '0 auto 10px auto', opacity: 0.5 }} />
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>No past payments found.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '600px', overflowY: 'auto', paddingRight: '5px' }}>
                                {paymentHistory.map((txn) => (
                                    <div key={txn.id} style={{ padding: '15px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', transition: '0.2s' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                            <div>
                                                <strong style={{ display: 'block', color: '#334155', fontSize: '0.95rem' }}>{txn.feeType}</strong>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Txn ID: {txn.id}</span>
                                            </div>
                                            <strong style={{ color: txn.status === 'Success' ? '#16a34a' : '#ef4444', fontSize: '1.1rem' }}>
                                                ₹{txn.amount}
                                            </strong>
                                        </div>
                                        
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Clock size={12}/> {new Date(txn.date).toLocaleDateString()}
                                            </span>
                                            
                                            {txn.status === 'Success' ? (
                                                <button onClick={() => handleDownloadReceipt(txn)} style={{ background: '#e0f2fe', color: '#0284c7', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                                    <Download size={14}/> Receipt
                                                </button>
                                            ) : (
                                                <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 'bold' }}>Failed</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default Fees;
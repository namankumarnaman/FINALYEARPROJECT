import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    IndianRupee, Home, GraduationCap, FileText, 
    TrendingUp, Search, Filter, Eye, X, CheckCircle, Clock, 
    XCircle, Receipt, BookOpen, Loader2
} from "lucide-react";

const FinanceOverview = () => {
    const { token } = useAuth();
    
    const [summary, setSummary] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [filterFeeType, setFilterFeeType] = useState("All");
    const [selectedTxn, setSelectedTxn] = useState(null);

    const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', maximumFractionDigits: 0
        }).format(amount || 0);
    };

    const getOrdinal = (n) => {
        if(!n) return "-";
        const s = ["th", "st", "nd", "rd"], v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    useEffect(() => {
        const fetchFinanceData = async () => {
            setLoading(true);
            try {
                // Fetch real transactions from Database
                const res = await axios.get(`${API_URL}/finance/transactions`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const txns = res.data || [];
                setTransactions(txns);

                // Auto-calculate summary based on real transactions
                let total = 0, tuition = 0, dev = 0, hostel = 0, exam = 0, library = 0;
                
                txns.forEach(t => {
                    if (t.status === 'Success') {
                        total += t.amount;
                        if(t.feeType === 'Tuition Fee') tuition += t.amount;
                        else if(t.feeType === 'Development Fee') dev += t.amount;
                        else if(t.feeType === 'Hostel Fee') hostel += t.amount;
                        else if(t.feeType === 'Examination Fee') exam += t.amount;
                        else if(t.feeType === 'Library Fine') library += t.amount;
                    }
                });

                setSummary({
                    totalCollected: total,
                    tuitionFee: tuition,
                    developmentFee: dev,
                    hostelFee: hostel,
                    examFee: exam,
                    libraryFine: library
                });

            } catch (err) {
                setError("Failed to load financial data from server.");
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchFinanceData();
    }, [token, API_URL]);

    const filteredTransactions = transactions.filter(txn => {
        const matchSearch = txn.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            txn.regNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            txn.id?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchType = filterFeeType === "All" || txn.feeType === filterFeeType;
        return matchSearch && matchType;
    });

    return (
        <DashboardLayout title="Fees & Finance" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                
                {error && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '15px', borderRadius: '8px', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <XCircle size={20} /> <strong>Error:</strong> {error}
                    </div>
                )}

                {/* ---------- TOP KPI CARDS SECTION ---------- */}
                {loading ? <div style={{textAlign:'center', padding:'40px'}}><Loader2 className="animate-spin" size={40} color="#16a34a"/></div> : summary && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                        
                        {/* Master Collection Card */}
                        <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', padding: '20px', borderRadius: '12px', color: 'white', boxShadow: '0 10px 15px -3px rgba(15, 23, 42, 0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.8, marginBottom: '10px' }}>
                                <IndianRupee size={20} />
                                <span style={{ fontSize: '1rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Collection (YTD)</span>
                            </div>
                            <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '800' }}>{formatCurrency(summary.totalCollected)}</h2>
                        </div>

                        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #16a34a', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '8px', width: 'fit-content', marginBottom: '10px' }}><GraduationCap size={24} color="#16a34a"/></div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>Tuition Fees</p>
                            <h3 style={{ margin: '5px 0 0 0', color: '#0f172a', fontSize: '1.6rem', fontWeight: '800' }}>{formatCurrency(summary.tuitionFee)}</h3>
                        </div>

                        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #0284c7', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ background: '#f0f9ff', padding: '10px', borderRadius: '8px', width: 'fit-content', marginBottom: '10px' }}><TrendingUp size={24} color="#0284c7"/></div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>Development Fees</p>
                            <h3 style={{ margin: '5px 0 0 0', color: '#0f172a', fontSize: '1.6rem', fontWeight: '800' }}>{formatCurrency(summary.developmentFee)}</h3>
                        </div>

                        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #d97706', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ background: '#fffbeb', padding: '10px', borderRadius: '8px', width: 'fit-content', marginBottom: '10px' }}><Home size={24} color="#d97706"/></div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>Hostel Fees</p>
                            <h3 style={{ margin: '5px 0 0 0', color: '#0f172a', fontSize: '1.6rem', fontWeight: '800' }}>{formatCurrency(summary.hostelFee)}</h3>
                        </div>

                        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #7c3aed', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ background: '#f5f3ff', padding: '10px', borderRadius: '8px', width: 'fit-content', marginBottom: '10px' }}><FileText size={24} color="#7c3aed"/></div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>Examination Fees</p>
                            <h3 style={{ margin: '5px 0 0 0', color: '#0f172a', fontSize: '1.6rem', fontWeight: '800' }}>{formatCurrency(summary.examFee)}</h3>
                        </div>
                        
                        {/* Added Library Fines Card to Principal View */}
                        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #ef4444', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ background: '#fef2f2', padding: '10px', borderRadius: '8px', width: 'fit-content', marginBottom: '10px' }}><BookOpen size={24} color="#ef4444"/></div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>Library Fines</p>
                            <h3 style={{ margin: '5px 0 0 0', color: '#0f172a', fontSize: '1.6rem', fontWeight: '800' }}>{formatCurrency(summary.libraryFine)}</h3>
                        </div>
                    </div>
                )}

                {/* ---------- TRANSACTIONS TABLE SECTION ---------- */}
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    
                    <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                        <div>
                            <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Receipt size={22} color="#0284c7" /> Recent Transactions
                            </h4>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Live feed of payments made via the Student Portal.</p>
                        </div>

                        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px', background: 'white' }}>
                                <Filter size={16} color="#64748b" />
                                <select value={filterFeeType} onChange={(e) => setFilterFeeType(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                    <option value="All">All Fee Types</option>
                                    <option value="Tuition Fee">Tuition Fee</option>
                                    <option value="Development Fee">Development Fee</option>
                                    <option value="Hostel Fee">Hostel Fee</option>
                                    <option value="Examination Fee">Examination Fee</option>
                                    <option value="Library Fine">Library Fine</option>
                                </select>
                            </div>
                            <div style={{ position: 'relative', background: 'white', borderRadius: '6px' }}>
                                <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                                <input type="text" placeholder="Search Txn ID, Name, Reg No..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', minWidth: '250px', padding: '10px 10px 10px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                            </div>
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
                        {loading ? <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>Loading transaction records...</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f1f5f9', color: '#475569', borderBottom: '2px solid #cbd5e1' }}>
                                        <th style={{ padding: '15px' }}>Txn ID & Date</th>
                                        <th style={{ padding: '15px' }}>Student Details</th>
                                        <th style={{ padding: '15px' }}>Fee Type</th>
                                        <th style={{ padding: '15px', textAlign: 'right' }}>Amount</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Status</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTransactions.length === 0 ? (
                                        <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No transactions found.</td></tr>
                                    ) : (
                                        filteredTransactions.map((txn) => (
                                            <tr key={txn._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                
                                                <td style={{ padding: '15px' }}>
                                                    <div style={{ fontWeight: '700', color: '#0f172a' }}>{txn.id}</div>
                                                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                                                        {new Date(txn.date).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' })}
                                                    </div>
                                                </td>
                                                
                                                <td style={{ padding: '15px' }}>
                                                    <div style={{ fontWeight: '700', color: '#334155' }}>{txn.studentName}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        {txn.regNo} | {txn.branch} ({getOrdinal(txn.semester)})
                                                    </div>
                                                </td>
                                                
                                                <td style={{ padding: '15px' }}>
                                                    <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '600' }}>
                                                        {txn.feeType}
                                                    </span>
                                                </td>

                                                <td style={{ padding: '15px', textAlign: 'right', fontWeight: '800', color: '#0f172a', fontSize: '1.1rem' }}>
                                                    {formatCurrency(txn.amount)}
                                                </td>
                                                
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    {txn.status === 'Success' && <span style={{ background: '#f0fdf4', color: '#16a34a', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid #bbf7d0', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={12}/> Paid</span>}
                                                    {txn.status === 'Pending' && <span style={{ background: '#fffbeb', color: '#d97706', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: '1px solid #fde68a', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Clock size={12}/> Pending</span>}
                                                </td>

                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    <button onClick={() => setSelectedTxn(txn)} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', margin: '0 auto' }}>
                                                        <Eye size={16} /> Receipt
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* ---------- RECEIPT MODAL ---------- */}
                {selectedTxn && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                        <div style={{ background: 'white', borderRadius: '12px', width: '95%', maxWidth: '500px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden' }}>
                            <div style={{ padding: '20px', background: '#f8fafc', borderBottom: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}><Receipt size={20} color="#0284c7"/> Payment Receipt</h3>
                                    <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>GEC Sheohar - Finance Dept.</p>
                                </div>
                                <button onClick={() => setSelectedTxn(null)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                            </div>

                            <div style={{ padding: '25px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                                    <h2 style={{ margin: 0, fontSize: '2.5rem', color: '#0f172a', fontWeight: '800' }}>{formatCurrency(selectedTxn.amount)}</h2>
                                    <p style={{ margin: '5px 0 0 0', color: selectedTxn.status === 'Success' ? '#16a34a' : '#ef4444', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                                        {selectedTxn.status === 'Success' ? <CheckCircle size={16}/> : <XCircle size={16}/>} Payment {selectedTxn.status}
                                    </p>
                                </div>

                                <div style={{ borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '15px 0', display: 'grid', gap: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: '#64748b', fontWeight: '500' }}>Transaction ID</span>
                                        <span style={{ color: '#0f172a', fontWeight: '700' }}>{selectedTxn.id}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: '#64748b', fontWeight: '500' }}>Date & Time</span>
                                        <span style={{ color: '#0f172a', fontWeight: '600' }}>{new Date(selectedTxn.date).toLocaleString('en-IN')}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: '#64748b', fontWeight: '500' }}>Fee Category</span>
                                        <span style={{ color: '#0284c7', fontWeight: '700' }}>{selectedTxn.feeType}</span>
                                    </div>
                                </div>

                                <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
                                    <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Paid By</p>
                                    <div style={{ fontWeight: '700', color: '#334155', fontSize: '1.1rem' }}>{selectedTxn.studentName}</div>
                                    <div style={{ color: '#475569', fontSize: '0.9rem', marginTop: '4px' }}>Reg: {selectedTxn.regNo}</div>
                                    <div style={{ color: '#475569', fontSize: '0.9rem' }}>{selectedTxn.branch} | {getOrdinal(selectedTxn.semester)} Sem</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default FinanceOverview;
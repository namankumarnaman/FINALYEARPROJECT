import React, { useState } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { BookOpen, CornerDownLeft, Search, Loader2, CheckCircle, RefreshCw, AlertCircle, UserCheck, BookMarked, ArrowRight } from "lucide-react";

const IssueReturn = () => {
    const { token } = useAuth();
    
    // States for Issue Desk
    const [issueData, setIssueData] = useState({ regNo: "", isbn: "", days: "15" });
    const [issueMsg, setIssueMsg] = useState({ text: "", type: "" });
    const [isIssuing, setIsIssuing] = useState(false);

    // Live Verification States
    const [memberInfo, setMemberInfo] = useState(null); 
    const [memberErr, setMemberErr] = useState("");
    const [bookInfo, setBookInfo] = useState(null);
    const [bookErr, setBookErr] = useState("");

    // States for Return/Renew Desk
    const [searchQuery, setSearchQuery] = useState("");
    const [activeRecords, setActiveRecords] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [returnMsg, setReturnMsg] = useState({ text: "", type: "" });
    const [hasSearched, setHasSearched] = useState(false);

    const showMessage = (setter, text, type) => {
        setter({ text, type });
        setTimeout(() => setter({ text: "", type: "" }), 5000);
    };

    // ----------------------------------------------------
    // LIVE VERIFICATION: MEMBER (STUDENT OR STAFF)
    // ----------------------------------------------------
    const verifyMember = async () => {
        if (!issueData.regNo.trim()) {
            setMemberInfo(null);
            setMemberErr("");
            return;
        }
        try {
            setMemberErr("");
            const res = await axios.get(`http://127.0.0.1:5000/api/library/verify-student/${issueData.regNo}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMemberInfo(res.data);
        } catch (err) {
            setMemberInfo(null);
            setMemberErr(err.response?.data?.message || "Member not found. Check ID.");
        }
    };

    // ----------------------------------------------------
    // LIVE VERIFICATION: BOOK
    // ----------------------------------------------------
    const verifyBook = async () => {
        if (!issueData.isbn.trim()) {
            setBookInfo(null);
            setBookErr("");
            return;
        }
        try {
            setBookErr("");
            const res = await axios.get(`http://127.0.0.1:5000/api/library/verify-book/${issueData.isbn}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBookInfo(res.data);
        } catch (err) {
            setBookInfo(null);
            setBookErr(err.response?.data?.message || "Book not found");
        }
    };

    // ----------------------------------------------------
    // HANDLE ISSUE BOOK
    // ----------------------------------------------------
    const handleIssue = async (e) => {
        e.preventDefault();
        
        if (memberErr || bookErr) {
            showMessage(setIssueMsg, "Please resolve errors before issuing.", "error");
            return;
        }

        setIsIssuing(true);
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/library/issue", issueData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showMessage(setIssueMsg, res.data.message, "success");
            
            setIssueData({ regNo: "", isbn: "", days: "15" }); 
            setMemberInfo(null);
            setBookInfo(null);
        } catch (err) {
            showMessage(setIssueMsg, err.response?.data?.message || "Error issuing book", "error");
        } finally {
            setIsIssuing(false);
        }
    };

    // ----------------------------------------------------
    // SEARCH ACTIVE RECORDS FOR RETURN/RENEW
    // ----------------------------------------------------
    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        setIsSearching(true);
        setHasSearched(true);
        setActiveRecords([]); 
        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/library/search-issues?query=${searchQuery}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setActiveRecords(res.data);
        } catch (err) {
            showMessage(setReturnMsg, err.response?.data?.message || "No records found.", "error");
        } finally {
            setIsSearching(false);
        }
    };

    // ----------------------------------------------------
    // HANDLE RETURN & RENEW
    // ----------------------------------------------------
    const handleReturn = async (issueId) => {
        if(!window.confirm("Confirm book return?")) return;
        try {
            await axios.put(`http://127.0.0.1:5000/api/library/return/${issueId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showMessage(setReturnMsg, "Book returned successfully!", "success");
            setActiveRecords(activeRecords.filter(record => record._id !== issueId));
        } catch (err) {
            showMessage(setReturnMsg, err.response?.data?.message || "Failed to return book.", "error");
        }
    };

    const handleRenew = async (issueId) => {
        if(!window.confirm("Extend due date by 15 days?")) return;
        try {
            await axios.put(`http://127.0.0.1:5000/api/library/renew/${issueId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showMessage(setReturnMsg, "Book renewed successfully for 15 days!", "success");
            document.getElementById("searchBtn").click(); 
        } catch (err) {
            showMessage(setReturnMsg, err.response?.data?.message || "Failed to renew book.", "error");
        }
    };

    const calculateFine = (dueDate) => {
        const today = new Date(); today.setHours(0,0,0,0);
        const due = new Date(dueDate); due.setHours(0,0,0,0);
        const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays < 0 ? Math.abs(diffDays) * 15 : 0; 
    };

    return (
        <DashboardLayout title="Issue & Return Desk" role="library">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' }}>
                
                {/* ========================================================= */}
                {/* LEFT COL: ISSUE BOOK FORM */}
                {/* ========================================================= */}
                <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', height: 'max-content' }}>
                    <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '20px' }}>
                        <h4 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.2rem' }}>
                            <BookOpen size={20} color="#0284c7" /> Issue New Book
                        </h4>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>Enter details to issue a book to any member.</p>
                    </div>

                    {issueMsg.text && (
                        <div style={{ padding: '10px 12px', marginBottom: '15px', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px',
                            background: issueMsg.type === 'success' ? '#f0fdf4' : '#fef2f2', 
                            color: issueMsg.type === 'success' ? '#16a34a' : '#dc2626',
                            border: `1px solid ${issueMsg.type === 'success' ? '#bbf7d0' : '#fecaca'}`
                        }}>
                            {issueMsg.type === 'success' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>}
                            {issueMsg.text}
                        </div>
                    )}

                    <form onSubmit={handleIssue} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        
                        {/* Member ID (RegNo or EmpId) */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '6px', color: '#334155' }}>
                                ID (Reg No. / Emp ID) <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <input 
                                type="text" 
                                placeholder="e.g. 22101105001 or EMP-101" 
                                value={issueData.regNo} 
                                onChange={(e) => setIssueData({...issueData, regNo: e.target.value})} 
                                onBlur={verifyMember}
                                required 
                                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: memberErr ? '2px solid #fca5a5' : '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', background: '#f8fafc' }} 
                                onFocus={e => e.target.style.background = '#fff'}
                            />
                            {/* Live Verification Badge */}
                            {memberInfo && (
                                <div style={{ marginTop: '8px', padding: '8px 12px', background: '#e0f2fe', border: '1px solid #bae6fd', borderRadius: '6px', fontSize: '0.8rem', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <UserCheck size={14} /> 
                                    <strong>{memberInfo.name}</strong> • {memberInfo.branch}
                                    {memberInfo.semester !== "Faculty" && ` • Sem ${memberInfo.semester}`}
                                </div>
                            )}
                            {memberErr && <div style={{ marginTop: '4px', color: '#ef4444', fontSize: '0.8rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}><AlertCircle size={12}/> {memberErr}</div>}
                        </div>

                        {/* Book ISBN */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '6px', color: '#334155' }}>
                                Book ISBN / Accession No. <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <input 
                                type="text" 
                                placeholder="Scan or enter Book ISBN" 
                                value={issueData.isbn} 
                                onChange={(e) => setIssueData({...issueData, isbn: e.target.value})} 
                                onBlur={verifyBook}
                                required 
                                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: bookErr ? '2px solid #fca5a5' : '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', background: '#f8fafc' }} 
                                onFocus={e => e.target.style.background = '#fff'}
                            />
                            {bookInfo && (
                                <div style={{ marginTop: '8px', padding: '8px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', fontSize: '0.8rem', color: '#15803d', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BookMarked size={14} /> <strong>{bookInfo.title}</strong></span>
                                    <span style={{ paddingLeft: '20px' }}>By: {bookInfo.author} | Copies Available: <strong style={{ color: bookInfo.availableCopies > 0 ? '#16a34a' : '#ef4444', fontSize: '0.9rem' }}>{bookInfo.availableCopies}</strong></span>
                                </div>
                            )}
                            {bookErr && <div style={{ marginTop: '4px', color: '#ef4444', fontSize: '0.8rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}><AlertCircle size={12}/> {bookErr}</div>}
                        </div>

                        {/* Duration */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '6px', color: '#334155' }}>
                                Issue Duration <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <select value={issueData.days} onChange={(e) => setIssueData({...issueData, days: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', background: '#f8fafc', cursor: 'pointer' }}>
                                <option value="7">7 Days Standard</option>
                                <option value="15">15 Days Extended</option>
                                <option value="30">1 Month (Staff / Special)</option>
                            </select>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isIssuing || bookInfo?.availableCopies < 1 || !!memberErr || !!bookErr} 
                            style={{ background: '#0ea5e9', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontSize: '1rem', fontWeight: 'bold', cursor: (bookInfo?.availableCopies < 1 || memberErr || bookErr) ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: (bookInfo?.availableCopies < 1 || memberErr || bookErr) ? 0.6 : 1, transition: '0.2s', marginTop: '5px' }}
                        >
                            {isIssuing ? <Loader2 size={18} className="animate-spin" /> : <>Issue Book <ArrowRight size={16}/></>}
                        </button>
                    </form>
                </div>

                {/* ========================================================= */}
                {/* RIGHT COL: RETURN / RENEW DESK */}
                {/* ========================================================= */}
                <div className="card" style={{ padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '20px' }}>
                        <h4 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.2rem' }}>
                            <CornerDownLeft size={20} color="#10b981" /> Return & Renew Portal
                        </h4>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>Search active records to process returns.</p>
                    </div>

                    {returnMsg.text && (
                        <div style={{ padding: '10px 12px', marginBottom: '15px', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px',
                            background: returnMsg.type === 'success' ? '#f0fdf4' : '#fef2f2', 
                            color: returnMsg.type === 'success' ? '#16a34a' : '#dc2626',
                            border: `1px solid ${returnMsg.type === 'success' ? '#bbf7d0' : '#fecaca'}`
                        }}>
                            {returnMsg.type === 'success' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>}
                            {returnMsg.text}
                        </div>
                    )}

                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input 
                                type="text" 
                                placeholder="Enter Reg No, Emp ID or ISBN..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                required
                                style={{ width: '100%', padding: '12px 15px 12px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', background: '#f8fafc', transition: '0.2s' }} 
                                onFocus={e => e.target.style.background = '#fff'}
                            />
                        </div>
                        <button id="searchBtn" type="submit" disabled={isSearching} style={{ padding: '0 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.95rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: '0.2s' }}>
                            {isSearching ? <Loader2 size={18} className="animate-spin" /> : "Search"}
                        </button>
                    </form>
                    
                    {/* SEARCH RESULTS AREA */}
                    {activeRecords.length > 0 ? (
                        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc', color: '#475569', fontSize: '0.8rem' }}>
                                        <th style={{ padding: '10px', borderBottom: '2px solid #e2e8f0' }}>Member Details</th>
                                        <th style={{ padding: '10px', borderBottom: '2px solid #e2e8f0' }}>Book Details</th>
                                        <th style={{ padding: '10px', borderBottom: '2px solid #e2e8f0' }}>Due & Fine</th>
                                        <th style={{ padding: '10px', borderBottom: '2px solid #e2e8f0', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {activeRecords.map((record) => {
                                        const fine = calculateFine(record.dueDate);
                                        const memberName = record.student ? record.student.name : (record.faculty ? `${record.faculty.name} (Faculty)` : "Unknown");
                                        const memberId = record.student ? record.student.regNo : (record.faculty ? record.faculty.empId : "Unknown");
                                        
                                        return (
                                            <tr key={record._id} style={{ borderBottom: '1px solid #e2e8f0', background: 'white' }}>
                                                <td style={{ padding: '10px' }}>
                                                    <strong style={{ display: 'block', color: '#0f172a', fontSize: '0.9rem' }}>{memberName}</strong>
                                                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{memberId}</span>
                                                </td>
                                                <td style={{ padding: '10px' }}>
                                                    <strong style={{ display: 'block', color: '#0284c7', fontSize: '0.9rem' }}>{record.book?.title}</strong>
                                                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>ISBN: {record.book?.isbn}</span>
                                                </td>
                                                <td style={{ padding: '10px' }}>
                                                    <strong style={{ display: 'block', color: fine > 0 ? '#ef4444' : '#1e293b', fontSize: '0.9rem' }}>
                                                        {new Date(record.dueDate).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'})}
                                                    </strong>
                                                    {fine > 0 && <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}><AlertCircle size={10}/> Fine: ₹{fine}</span>}
                                                </td>
                                                <td style={{ padding: '10px', textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', flexDirection: 'column' }}>
                                                        <button onClick={() => handleReturn(record._id)} style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', padding: '6px 10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.8rem' }}>
                                                            <CheckCircle size={14} /> Return
                                                        </button>
                                                        <button onClick={() => handleRenew(record._id)} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '6px 10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.8rem' }}>
                                                            <RefreshCw size={14} /> Renew
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ padding: '30px 15px', background: '#f8fafc', borderRadius: '8px', border: '2px dashed #cbd5e1', textAlign: 'center', color: '#64748b' }}>
                            <div style={{ background: '#e2e8f0', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 10px auto' }}>
                                <Search size={24} color="#94a3b8" />
                            </div>
                            <h3 style={{ margin: '0 0 5px 0', color: '#475569', fontSize: '1rem' }}>Ready to Process</h3>
                            <p style={{ margin: 0, fontSize: '0.85rem' }}>
                                {hasSearched ? "No active issues found." : "Enter ID or ISBN to find books."}
                            </p>
                        </div>
                    )}
                </div>
                
            </div>
        </DashboardLayout>
    );
};

export default IssueReturn;
import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Users, Search, Eye, UserCheck, ShieldAlert, Download, X, Phone, BookOpen, Loader2, Filter } from "lucide-react";

const LibraryMembers = () => {
    const { token } = useAuth();
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("All"); // 'All', 'Student', 'Faculty'
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal States
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [modalLoading, setModalLoading] = useState(false);

    // 1. Fetch Dynamic Data from Backend
    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await axios.get("http://127.0.0.1:5000/api/library/members", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMembers(res.data);
            } catch (error) {
                console.error("Failed to load member directory", error);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchMembers();
    }, [token]);

    // 2. View Profile & History Logic
    const handleViewProfile = async (id) => {
        setShowModal(true);
        setModalLoading(true);
        setModalData(null);
        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/library/member-history/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setModalData(res.data); // Contains { student, history }
        } catch (error) {
            alert("Failed to load profile and history.");
            setShowModal(false);
        } finally {
            setModalLoading(false);
        }
    };

    // 3. Download CSV Logic
    const handleDownloadCSV = () => {
        if(displayedMembers.length === 0) return alert("No data to download!");
        
        const headers = ["Sl No,ID (Reg No / Emp ID),Member Name,Role,Department/Branch,Semester,Total Books Issued,Fine Dues,Status"];
        const rows = displayedMembers.map((m, idx) => {
            const isFaculty = m.name.includes("(Faculty)");
            const role = isFaculty ? "Faculty" : "Student";
            const cleanName = m.name.replace(" (Faculty)", "").replace(/,/g, ""); // Remove commas to prevent CSV breakage
            
            return `${idx + 1},${m.regNo},${cleanName},${role},${m.branch},${m.semester},${m.issuedCount},${m.fineDues},${m.status}`;
        });
        
        const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "Library_Member_Records.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // 4. Filtering Logic
    const displayedMembers = members.filter(m => {
        const isFaculty = m.name.includes("(Faculty)");
        const matchesSearch = m.regNo.toLowerCase().includes(searchTerm.toLowerCase()) || m.name.toLowerCase().includes(searchTerm.toLowerCase());
        
        let matchesFilter = true;
        if (roleFilter === "Student" && isFaculty) matchesFilter = false;
        if (roleFilter === "Faculty" && !isFaculty) matchesFilter = false;

        return matchesSearch && matchesFilter;
    });

    return (
        <DashboardLayout title="Member Directory" role="library">
            <div className="card" style={{ borderRadius: '15px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                
                {/* Header & Controls */}
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px', marginBottom: '20px' }}>
                    <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px', color: '#0f172a', fontSize: '1.3rem' }}>
                        <Users size={24} color="#0284c7" /> All Library Members
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        
                        {/* Role Filter */}
                        <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0 10px' }}>
                            <Filter size={16} color="#64748b" />
                            <select 
                                value={roleFilter} 
                                onChange={(e) => setRoleFilter(e.target.value)}
                                style={{ border: 'none', background: 'transparent', padding: '10px', outline: 'none', color: '#475569', fontWeight: '600', cursor: 'pointer' }}
                            >
                                <option value="All">All Members</option>
                                <option value="Student">Students Only</option>
                                <option value="Faculty">Faculty Only</option>
                            </select>
                        </div>

                        {/* Search Bar */}
                        <div style={{ position: 'relative', width: '260px' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input 
                                type="text" 
                                placeholder="Search ID or Name..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', transition: '0.2s' }} 
                            />
                        </div>
                        
                        {/* Export Button */}
                        <button onClick={handleDownloadCSV} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0 15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                            <Download size={18} /> Export Data
                        </button>
                    </div>
                </div>

                {/* Main Dynamic Table */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', color: '#475569', borderBottom: '2px solid #e2e8f0', whiteSpace: 'nowrap' }}>
                                <th style={{ padding: '15px' }}>Sl No.</th>
                                <th style={{ padding: '15px' }}>ID (Reg No. / Emp ID)</th>
                                <th style={{ padding: '15px' }}>Member Details</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Role</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Books Issued</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Fine / Status</th>
                                <th style={{ padding: '15px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}><Loader2 size={30} className="animate-spin" style={{ margin: '0 auto', color: '#0284c7' }}/></td></tr>
                            ) : displayedMembers.length > 0 ? (
                                displayedMembers.map((member, index) => {
                                    const isFaculty = member.name.includes("(Faculty)");
                                    const cleanName = member.name.replace(" (Faculty)", "");

                                    return (
                                        <tr key={member._id} style={{ borderBottom: '1px solid #f1f5f9', transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.background='#fcfdfe'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                                            <td style={{ padding: '15px', color: '#64748b', fontWeight: 'bold' }}>{index + 1}</td>
                                            <td style={{ padding: '15px', fontWeight: '700', color: '#1e293b' }}>{member.regNo}</td>
                                            
                                            <td style={{ padding: '15px' }}>
                                                <div style={{ fontWeight: '700', color: '#0f172a' }}>{cleanName}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{member.branch} {isFaculty ? "" : `(Sem ${member.semester})`}</div>
                                            </td>

                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <span style={{ 
                                                    padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '800',
                                                    background: isFaculty ? '#f3e8ff' : '#f1f5f9',
                                                    color: isFaculty ? '#7c3aed' : '#475569',
                                                    border: `1px solid ${isFaculty ? '#d8b4fe' : '#e2e8f0'}`
                                                }}>
                                                    {isFaculty ? "FACULTY" : "STUDENT"}
                                                </span>
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <span style={{ padding: '6px 12px', background: '#e0f2fe', color: '#0284c7', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '800' }}>
                                                    {member.issuedCount} {member.issuedCount === 1 ? 'Book' : 'Books'}
                                                </span>
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <div style={{ fontWeight: 'bold', color: member.fineDues > 0 ? '#dc2626' : '#64748b', marginBottom: '4px' }}>
                                                    ₹ {member.fineDues}
                                                </div>
                                                <span style={{ 
                                                    padding: '3px 8px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: '800',
                                                    background: member.status === 'Active' ? '#dcfce7' : '#fee2e2',
                                                    color: member.status === 'Active' ? '#16a34a' : '#dc2626'
                                                }}>
                                                    {member.status.toUpperCase()}
                                                </span>
                                            </td>
                                            
                                            <td style={{ padding: '15px', textAlign: 'right' }}>
                                                <button onClick={() => handleViewProfile(member.regNo)} style={{ padding: '8px 12px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}>
                                                    <Eye size={16} /> View
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr><td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No records found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bottom Summary Boxes */}
            <div style={{ marginTop: '20px', display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ flex: 1, padding: '15px 20px', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <UserCheck size={24} color="#16a34a" />
                    <div>
                        <span style={{ display: 'block', fontSize: '1.2rem', color: '#15803d', fontWeight: '800' }}>{members.filter(m => m.status === 'Active').length}</span>
                        <span style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: '600' }}>Active Accounts</span>
                    </div>
                </div>
                <div style={{ flex: 1, padding: '15px 20px', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ShieldAlert size={24} color="#dc2626" />
                    <div>
                        <span style={{ display: 'block', fontSize: '1.2rem', color: '#b91c1c', fontWeight: '800' }}>{members.filter(m => m.status === 'Blocked').length}</span>
                        <span style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: '600' }}>Blocked (High Dues)</span>
                    </div>
                </div>
            </div>

            {/* ========================================================= */}
            {/* VIP PROFILE & HISTORY MODAL */}
            {/* ========================================================= */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: '#f8fafc', borderRadius: '16px', width: '95%', maxWidth: '850px', height: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                        
                        <div style={{ background: 'white', padding: '20px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0' }}>
                            <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}><BookOpen size={22} color="#0284c7"/> Member Dossier</h3>
                            <button onClick={() => setShowModal(false)} style={{ border: 'none', background: '#f1f5f9', color: '#64748b', padding: '6px', borderRadius: '50%', cursor: 'pointer' }}><X size={20}/></button>
                        </div>

                        <div style={{ padding: '25px', overflowY: 'auto', flex: 1 }}>
                            {modalLoading ? (
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                    <Loader2 size={40} className="animate-spin" style={{ color: '#0284c7' }} />
                                </div>
                            ) : modalData && modalData.student ? (
                                <>
                                    {/* Member Info Card */}
                                    <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '25px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                                        <div style={{ width: '70px', height: '70px', background: '#e0f2fe', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#0284c7', fontSize: '2rem', fontWeight: 'bold' }}>
                                            {modalData.student.name.charAt(0)}
                                        </div>
                                        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
                                            <div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>Name</div>
                                                <div style={{ fontSize: '1rem', color: '#0f172a', fontWeight: 'bold' }}>{modalData.student.name.replace(" (Faculty)", "")}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>ID (Reg/Emp)</div>
                                                <div style={{ fontSize: '1rem', color: '#0f172a', fontWeight: 'bold' }}>{modalData.student.regNo || modalData.student.empId}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>Dept / Branch</div>
                                                <div style={{ fontSize: '1rem', color: '#0f172a', fontWeight: 'bold' }}>
                                                    {modalData.student.branch || modalData.student.department} 
                                                    {!modalData.student.name.includes("(Faculty)") && ` (Sem ${modalData.student.semester})`}
                                                </div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>Phone</div>
                                                <div style={{ fontSize: '0.9rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={12}/> {modalData.student.mobile || 'N/A'}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Complete History Table */}
                                    <h4 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Complete Issue History</h4>
                                    <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                            <thead>
                                                <tr style={{ background: '#f8fafc', color: '#475569', fontSize: '0.85rem' }}>
                                                    <th style={{ padding: '12px 15px', borderBottom: '1px solid #e2e8f0' }}>Sl No.</th>
                                                    <th style={{ padding: '12px 15px', borderBottom: '1px solid #e2e8f0' }}>Book Details</th>
                                                    <th style={{ padding: '12px 15px', borderBottom: '1px solid #e2e8f0' }}>Issued On</th>
                                                    <th style={{ padding: '12px 15px', borderBottom: '1px solid #e2e8f0' }}>Due Date</th>
                                                    <th style={{ padding: '12px 15px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>Duration</th>
                                                    <th style={{ padding: '12px 15px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {modalData.history.length === 0 ? (
                                                    <tr><td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>No library records found.</td></tr>
                                                ) : (
                                                    modalData.history.map((h, i) => {
                                                        const issueDate = new Date(h.issueDate);
                                                        const dueDate = new Date(h.dueDate);
                                                        const durationDays = Math.round((dueDate - issueDate) / (1000 * 60 * 60 * 24));

                                                        return (
                                                            <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                                <td style={{ padding: '15px', color: '#64748b', fontWeight: 'bold' }}>{i + 1}</td>
                                                                <td style={{ padding: '15px' }}>
                                                                    <strong style={{ display: 'block', color: '#0284c7' }}>{h.book?.title || 'Unknown Book'}</strong>
                                                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>ISBN: {h.book?.isbn}</span>
                                                                </td>
                                                                <td style={{ padding: '15px', color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>
                                                                    {issueDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                                </td>
                                                                <td style={{ padding: '15px', color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>
                                                                    {dueDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                                </td>
                                                                <td style={{ padding: '15px', textAlign: 'center', color: '#1e293b', fontWeight: '800' }}>
                                                                    {durationDays} Days
                                                                </td>
                                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                                    <span style={{ 
                                                                        padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold',
                                                                        background: h.status === 'Issued' ? '#fff7ed' : '#f0fdf4',
                                                                        color: h.status === 'Issued' ? '#ea580c' : '#16a34a'
                                                                    }}>{h.status}</span>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            ) : (
                                <div style={{ textAlign: 'center', color: '#ef4444', padding: '30px' }}>Failed to load profile.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </DashboardLayout>
    );
};

export default LibraryMembers;
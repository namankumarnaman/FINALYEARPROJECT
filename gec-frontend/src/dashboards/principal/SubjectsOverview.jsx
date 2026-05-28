import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Search, Filter, GraduationCap, Info, BookMarked, Hash } from "lucide-react";

const SubjectsOverview = () => {
    const { token } = useAuth();
    
    const [subjects, setSubjects] = useState([]); 
    const [loading, setLoading] = useState(true); 
    const [error, setError] = useState(""); 

    const [searchTerm, setSearchTerm] = useState(""); 
    const [filterBranch, setFilterBranch] = useState("All"); 
    const [filterSemester, setFilterSemester] = useState("All"); 

    const getOrdinal = (n) => {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    // 1. Fetch ALL Data exactly ONCE when the component loads
    useEffect(() => {
        const fetchSubjects = async () => {
            setLoading(true); 
            try {
                // Bina params bheje hum saara data ek sath mangwa lenge
                const response = await axios.get("http://127.0.0.1:5000/api/academic/subjects", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSubjects(response.data);
            } catch (err) {
                setError("Failed to load subjects syllabus data.");
            } finally {
                setLoading(false); 
            }
        };

        if (token) fetchSubjects();
    }, [token]); // Dropdowns yahan se hata diye gaye hain taaki baar-baar API call na ho

    // 2. FRONTEND FILTERING LOGIC (Super Fast & Fixes the 'All' bug)
    const filteredSubjects = subjects.filter(sub => {
        // A. Check Search Match
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = !searchTerm || (
            (sub.subjectName?.toLowerCase().includes(searchLower)) || 
            (sub.subjectCode?.toLowerCase().includes(searchLower)) || 
            (sub.acronym?.toLowerCase().includes(searchLower))
        );

        // B. Check Branch Match
        const matchesBranch = filterBranch === "All" || sub.branch === filterBranch;

        // C. Check Semester Match (Comparing as Strings to prevent Type mismatch)
        const matchesSemester = filterSemester === "All" || String(sub.semester) === String(filterSemester);

        // Sirf wahi subjects return honge jo Teeno conditions (Search + Branch + Sem) pass karenge
        return matchesSearch && matchesBranch && matchesSemester;
    });

    return (
        <DashboardLayout title="Academic Syllabus" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* ---------- INFO BANNER SECTION ---------- */}
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '16px 20px', borderRadius: '12px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <Info size={24} color="#2563eb" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div>
                        <h4 style={{ margin: 0, color: '#1d4ed8', fontSize: '1.05rem', fontWeight: '700' }}>Read-Only View</h4>
                        <p style={{ margin: '4px 0 0 0', color: '#1e40af', fontSize: '0.9rem', lineHeight: '1.4' }}>
                            This dashboard provides a centralized overview of all academic subjects across departments. <strong>Adding, editing, or deleting subjects is restricted to the Academic Incharge / HOD Portal</strong> to maintain curricular integrity.
                        </p>
                    </div>
                </div>

                {/* ---------- MAIN CARD BOX ---------- */}
                <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    
                    {/* CARD HEADER */}
                    <div className="card-header" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <BookMarked size={24} color="#0284c7" />
                        <div>
                            <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>College Subject Directory</h4>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Total {filteredSubjects.length} subjects found based on current filters.</p>
                        </div>
                    </div>

                    {/* ---------- SEARCH AND FILTER SECTION ---------- */}
                    <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
                        
                        {/* Branch Dropdown */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <Filter size={16} color="#64748b" />
                            <select value={filterBranch} onChange={(e) => setFilterBranch(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Branches</option>
                                <option value="CE">CE</option>
                                <option value="EE">EE</option>
                                <option value="ECE">ECE</option>
                                <option value="ME">ME</option>
                                <option value="CSE(DS)">CSE(DS)</option>
                                <option value="CECA">CECA</option>
                            </select>
                        </div>

                        {/* Semester Dropdown */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <GraduationCap size={16} color="#64748b" />
                            <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Semesters</option>
                                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{getOrdinal(s)} Sem</option>)}
                            </select>
                        </div>

                        {/* Text Search Box */}
                        <div style={{ position: 'relative' }}>
                            <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                            <input type="text" placeholder="Search by Code or Name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>
                    </div>

                    {/* ---------- DATA TABLE SECTION ---------- */}
                    <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
                        
                        {loading ? <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>Loading subject directory...</p> : 
                        
                        error ? <p style={{ textAlign: 'center', color: '#ef4444', padding: '30px' }}>{error}</p> : (
                            
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' }}>
                                
                                <thead>
                                    <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                                        <th style={{ padding: '15px', width: '60px' }}>Sl No.</th>
                                        <th style={{ padding: '15px' }}>Subject Code</th>
                                        <th style={{ padding: '15px' }}>Subject Details</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Credits</th>
                                        <th style={{ padding: '15px' }}>Branch</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Semester</th>
                                    </tr>
                                </thead>
                                
                                <tbody>
                                    {filteredSubjects.length === 0 ? (
                                        <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No subjects found matching your criteria.</td></tr>
                                    ) : (
                                        filteredSubjects.map((sub, index) => (
                                            <tr key={sub._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                
                                                <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{index + 1}</td>
                                                
                                                <td style={{ padding: '15px', color: '#475569', fontWeight: '700' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        <Hash size={14} color="#94a3b8"/> {sub.subjectCode}
                                                    </div>
                                                </td>
                                                
                                                <td style={{ padding: '15px' }}>
                                                    <div style={{ fontWeight: '700', color: '#334155' }}>{sub.subjectName}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600', marginTop: '2px' }}>{sub.acronym}</div>
                                                </td>
                                                
                                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                                    <span style={{ background: '#f0fdf4', color: '#16a34a', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '800', border: '1px solid #bbf7d0' }}>
                                                        {sub.credits}
                                                    </span>
                                                </td>
                                                
                                                <td style={{ padding: '15px' }}>
                                                    <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '600' }}>{sub.branch}</span>
                                                </td>
                                                
                                                <td style={{ padding: '15px', textAlign: 'center', fontWeight: '700', color: '#0284c7' }}>
                                                    {getOrdinal(sub.semester)} Sem
                                                </td>
                                                
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default SubjectsOverview;
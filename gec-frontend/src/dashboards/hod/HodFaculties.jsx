import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Eye, Search, AlertCircle, X, BookOpen, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HodFaculties = () => {
    const { token, user } = useAuth();
    
    const [faculties, setFaculties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    // 🌟 NAYA: Har faculty ke kitne subjects hain, wo count store karne ke liye
    const [subjectCounts, setSubjectCounts] = useState({});

    // --- Modal States ---
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [staffSubjects, setStaffSubjects] = useState([]);
    const [loadingSubjects, setLoadingSubjects] = useState(false);

    const fetchDepartmentFaculties = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:5000/api/staff/all", {
                headers: { Authorization: `Bearer ${token}` }
            });

            const allStaff = response.data;
            const hodDept = user?.department; 

            const allowedDepts = (hodDept === 'CE' || hodDept === 'CECA') 
                ? ['CE', 'CECA'] 
                : [hodDept];

            const filteredFaculties = allStaff.filter(staff => {
                const isFacultyOrTA = staff.role === 'faculty' || 
                                      staff.role === 'technical_assistant' || 
                                      (staff.additionalRoles && staff.additionalRoles.includes('faculty'));
                
                if (!isFacultyOrTA) return false;

                const matchesDept = allowedDepts.includes(staff.department) || allowedDepts.includes(staff.secondaryDepartment);
                return matchesDept;
            });

            setFaculties(filteredFaculties);
            setError("");

            // 🌟 NAYA: Dynamically count subjects for each faculty
            const counts = {};
            await Promise.all(filteredFaculties.map(async (staff) => {
                try {
                    const res = await axios.get(`http://127.0.0.1:5000/api/academic/faculty-assignments/${staff._id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    counts[staff._id] = res.data.length; // Assign kiye gaye subjects ka count
                } catch (err) {
                    counts[staff._id] = 0;
                }
            }));
            setSubjectCounts(counts);

        } catch (err) {
            console.error("Error fetching faculties:", err);
            setError("Failed to load department faculties.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && user) {
            fetchDepartmentFaculties();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, user]);

    const displayFaculties = faculties.filter(f => 
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        f.empId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatDesignation = (role, additionalRoles) => {
        if (role === 'hod') return 'Head of Department';
        if (role === 'technical_assistant') return 'Technical Assistant';
        if (additionalRoles?.includes('academic_incharge')) return 'Faculty & Academic Incharge';
        return 'Assistant Professor'; 
    };

    const handleViewProfile = async (staff) => {
        setSelectedStaff(staff); 
        setLoadingSubjects(true);
        try {
            const response = await axios.get(`http://127.0.0.1:5000/api/academic/faculty-assignments/${staff._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStaffSubjects(response.data);
        } catch (err) {
            console.error("Failed to fetch subjects", err);
        } finally {
            setLoadingSubjects(false);
        }
    };

    const closeModal = () => {
        setSelectedStaff(null);
        setStaffSubjects([]);
    };

    return (
        <DashboardLayout title="Faculty Management" role="hod">
            <div className="card">
                <div className="card-header" style={{ flexWrap: 'wrap', gap: '15px' }}>
                    <h4>Department Faculty List ({user?.department === 'CE' || user?.department === 'CECA' ? 'CE & CECA' : user?.department})</h4>
                    
                    <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '5px 10px' }}>
                        <Search size={16} color="#94a3b8" />
                        <input 
                            type="text" 
                            placeholder="Search Name or Emp ID..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', fontSize: '0.85rem' }} 
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>Loading faculties...</p>
                    ) : error ? (
                        <p style={{ textAlign: 'center', padding: '20px', color: '#ef4444', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '5px' }}>
                            <AlertCircle size={18}/> {error}
                        </p>
                    ) : displayFaculties.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>No faculty records found for this department.</p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderBottom: '2px solid var(--primary)' }}>
                                    <th style={{ padding: '15px', width: '80px' }}>Sl No.</th>
                                    <th style={{ padding: '15px' }}>Emp ID</th>
                                    <th style={{ padding: '15px' }}>Name & Email</th>
                                    <th style={{ padding: '15px' }}>Designation</th>
                                    <th style={{ padding: '15px', textAlign: 'center' }}>Subjects</th>
                                    <th style={{ padding: '15px', textAlign: 'right' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayFaculties.map((staff, idx) => (
                                    <tr key={staff._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{idx + 1}</td>
                                        <td style={{ padding: '15px', fontWeight: '600' }}>{staff.empId}</td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ fontWeight: '700', color: 'var(--text-dark)' }}>{staff.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{staff.email}</div>
                                        </td>
                                        <td style={{ padding: '15px', color: '#475569' }}>
                                            {formatDesignation(staff.role, staff.additionalRoles)}
                                            {staff.secondaryDepartment && staff.secondaryDepartment !== "None" && (
                                                <span style={{ display: 'block', fontSize: '0.75rem', color: '#0284c7', marginTop: '2px' }}>
                                                    + {staff.secondaryDepartment}
                                                </span>
                                            )}
                                        </td>
                                        {/* 🌟 NAYA: Dynamically Show Total Assigned Subjects Count */}
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            <span style={{ color: 'var(--primary)', fontWeight: 'bold', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: '12px' }}>
                                                {subjectCounts[staff._id] !== undefined ? subjectCounts[staff._id] : '...'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => handleViewProfile(staff)}
                                                style={{ background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0284c7', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}>
                                                <Eye size={14} /> Profile
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* PROFILE MODAL */}
            {selectedStaff && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '600px', borderRadius: '12px', padding: '25px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                        
                        {/* Modal Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                {selectedStaff.profilePicUrl ? (
                                    <img src={`http://127.0.0.1:5000${selectedStaff.profilePicUrl}`} alt="Profile" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }} />
                                ) : (
                                    <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        <User size={30} />
                                    </div>
                                )}
                                
                                <div>
                                    <h3 style={{ margin: '0 0 5px 0', color: 'var(--text-dark)' }}>{selectedStaff.name}</h3>
                                    {/* 🌟 NAYA: Emp ID hataya yaha se, sirf designation dikhega */}
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>{formatDesignation(selectedStaff.role, selectedStaff.additionalRoles)}</p>
                                </div>
                            </div>
                            <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                <X size={24} />
                            </button>
                        </div>

                        {/* Modal Body: Assigned Subjects */}
                        <div>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', marginBottom: '15px' }}>
                                <BookOpen size={18} /> Assigned Subjects
                            </h4>

                            {loadingSubjects ? (
                                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading teaching assignments...</p>
                            ) : staffSubjects.length === 0 ? (
                                <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
                                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>No subjects assigned to this faculty yet.</p>
                                </div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9', color: '#475569', textAlign: 'left' }}>
                                            {/* 🌟 NAYA: Sl No. header add kiya */}
                                            <th style={{ padding: '10px', borderRadius: '6px 0 0 6px' }}>Sl No.</th>
                                            <th style={{ padding: '10px' }}>Code</th>
                                            <th style={{ padding: '10px' }}>Subject Name</th>
                                            <th style={{ padding: '10px' }}>Branch</th>
                                            <th style={{ padding: '10px', borderRadius: '0 6px 6px 0' }}>Sem</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {staffSubjects.map((assignment, index) => (
                                            <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                {/* 🌟 NAYA: Sl No. data dikhaya */}
                                                <td style={{ padding: '12px 10px', fontWeight: '600', color: '#94a3b8' }}>{index + 1}</td>
                                                <td style={{ padding: '12px 10px', fontWeight: '600' }}>{assignment.subject?.subjectCode || 'N/A'}</td>
                                                <td style={{ padding: '12px 10px', color: 'var(--text-dark)' }}>{assignment.subject?.subjectName || 'Unknown Subject'}</td>
                                                <td style={{ padding: '12px 10px' }}><span style={{ background: '#e0f2fe', color: '#0284c7', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>{assignment.branch}</span></td>
                                                <td style={{ padding: '12px 10px', color: '#64748b' }}>{assignment.semester}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                    </div>
                </div>
            )}

        </DashboardLayout>
    );
};

export default HodFaculties;
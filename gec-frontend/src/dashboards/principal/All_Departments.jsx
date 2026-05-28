import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Building2, UserCheck, GraduationCap, Users, Wrench, AlertCircle, ArrowRight, BookOpen, X, Mail, Shield, Link, Library as LibraryIcon, Home, FileText } from "lucide-react"; // Hash icon removed from imports

const All_Departments = () => {
    const { token } = useAuth();
    
    const [departmentsData, setDepartmentsData] = useState([]);
    const [staffList, setStaffList] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedDept, setSelectedDept] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [summaryRes, staffRes] = await Promise.all([
                    axios.get("http://127.0.0.1:5000/api/academic/departments-summary", { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get("http://127.0.0.1:5000/api/staff/all", { headers: { Authorization: `Bearer ${token}` } })
                ]);
                
                setDepartmentsData(summaryRes.data);
                setStaffList(staffRes.data);
                setError("");
            } catch (err) {
                console.error("API Error:", err);
                setError("Failed to load department statistics.");
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchDashboardData();
    }, [token]);

    // Handle "Civil" and "CE" exactly to match full names
    const getFullName = (acronym) => {
        const names = {
            'Civil': 'Civil Engineering',
            'CE': 'Civil Engineering',
            'EE': 'Electrical Engineering',
            'ECE': 'Electronics & Comm. Engineering',
            'ME': 'Mechanical Engineering',
            'CSE(DS)': 'Computer Science (Data Science)',
            'CECA': 'Civil Engg. w/ Computer Application',
            'Applied Science': 'Applied Science & Humanities',
            'Library': 'Central Library',
            'Hostel': 'Hostel Administration',
            'Academic Affairs': 'Academic Cell'
        };
        return names[acronym] || acronym;
    };

    // Forces "Civil" to render as "CE" globally
    const formatShortName = (name) => {
        if (name === 'Civil' || name === 'CE') return 'CE';
        return name;
    };

    const formatRole = (role) => {
        const roles = { 'faculty': 'Faculty', 'hod': 'HOD', 'academic_incharge': 'Academic Incharge', 'library': 'Library Admin', 'hostel': 'Hostel Admin', 'technical_assistant': 'Tech Asst.' };
        return roles[role] || role.toUpperCase();
    };

    // Unified Smart Calculation Engine for Both Academic and Admin Departments
    const getDeptStats = (deptName) => {
        let deptStaff = [];
        let inchargeName = "Not Assigned";
        let inchargeLabel = "HOD";
        let stat1 = { label: "Faculty", count: 0, icon: Users };
        let stat2 = { label: "Tech", count: 0, icon: Wrench };

        if (deptName === 'Library') {
            deptStaff = staffList.filter(s => s.role === 'library' || s.additionalRoles?.includes('library'));
            inchargeLabel = "Chief Librarian";
            if (deptStaff.length > 0) inchargeName = deptStaff[0].name;
        } 
        else if (deptName === 'Hostel') {
            deptStaff = staffList.filter(s => s.role === 'hostel' || s.additionalRoles?.includes('hostel'));
            inchargeLabel = "Chief Warden";
            if (deptStaff.length > 0) inchargeName = deptStaff[0].name;
        } 
        else if (deptName === 'Academic Affairs') {
            deptStaff = staffList.filter(s => s.role === 'academic_incharge' || s.additionalRoles?.includes('academic_incharge'));
            inchargeLabel = "Academic Incharge";
            const primary = deptStaff.find(s => s.role === 'academic_incharge');
            if (primary) inchargeName = primary.name;
            else if (deptStaff.length > 0) inchargeName = deptStaff[0].name; // Fallback
        } 
        else {
            // FIX: Treats both "Civil" and "CE" as the exact same department
            const isCivil = deptName === 'Civil' || deptName === 'CE';

            deptStaff = staffList.filter(s => {
                if (isCivil) {
                    return s.department === 'CE' || s.department === 'Civil' || s.secondaryDepartment === 'CE' || s.secondaryDepartment === 'Civil';
                }
                return s.department === deptName || s.secondaryDepartment === deptName;
            });

            inchargeLabel = "HOD";
            
            deptStaff.forEach(staff => {
                // Check if staff is HOD for this department
                const isPrimaryCivil = isCivil && (staff.department === 'CE' || staff.department === 'Civil');
                const isSecondaryCivil = isCivil && (staff.secondaryDepartment === 'CE' || staff.secondaryDepartment === 'Civil');

                if (staff.role === 'hod' && (staff.department === deptName || isPrimaryCivil)) {
                    inchargeName = staff.name;
                } else if (inchargeName === "Not Assigned" && staff.role === 'hod' && (staff.secondaryDepartment === deptName || isSecondaryCivil)) {
                    inchargeName = staff.name;
                }

                const isTA = staff.role === 'technical_assistant';
                const isFaculty = !isTA && ['faculty', 'hod', 'academic_incharge'].includes(staff.role);
                
                if (isTA) stat2.count++;
                if (isFaculty) stat1.count++;
            });
        }

        return { inchargeName, inchargeLabel, stat1, stat2, deptStaff };
    };

    const adminDivisions = [
        { name: 'Academic Affairs', icon: FileText, color: '#8b5cf6', bg: '#f3e8ff' },
        { name: 'Library', icon: LibraryIcon, color: '#f59e0b', bg: '#fef3c7' },
        { name: 'Hostel', icon: Home, color: '#10b981', bg: '#dcfce7' }
    ];

    return (
        <DashboardLayout title="College Departments & Divisions" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                
                {error && <div style={{ padding: '15px', background: '#fef2f2', borderLeft: '4px solid #ef4444', color: '#b91c1c', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: '500' }}><AlertCircle size={20} /> {error}</div>}
                {loading && !error && <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b', fontSize: '1rem' }}>Loading campus analytics...</div>}

                {!loading && !error && (
                    <>
                        {/* ========================================== */}
                        {/* ADMINISTRATIVE DIVISIONS SECTION           */}
                        {/* ========================================== */}
                        <section>
                            <h2 style={{ margin: '0 0 15px 0', color: '#0f172a', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                                <Shield size={22} color="#64748b" /> Administrative Divisions
                            </h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                                {adminDivisions.map((admin, index) => {
                                    const { inchargeName, inchargeLabel } = getDeptStats(admin.name);

                                    return (
                                        <div key={index} style={{ background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', transition: 'all 0.2s', cursor: 'default' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#cbd5e1'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}>
                                            <div style={{ padding: '15px', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                                <div style={{ background: admin.bg, padding: '8px', borderRadius: '8px' }}><admin.icon size={18} color={admin.color} /></div>
                                                <div>
                                                    <h3 style={{ margin: '0 0 4px 0', color: '#1e293b', fontSize: '1.05rem', fontWeight: '700' }}>{getFullName(admin.name)}</h3>
                                                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>Administration</span>
                                                </div>
                                            </div>

                                            <div style={{ padding: '15px', background: '#fcfcfc', flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <UserCheck size={18} color="#475569" />
                                                <div>
                                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>{inchargeLabel}</p>
                                                    <p style={{ margin: 0, fontSize: '0.95rem', color: '#334155', fontWeight: '600' }}>{inchargeName}</p>
                                                </div>
                                            </div>

                                            <button onClick={() => setSelectedDept(admin.name)} style={{ width: '100%', padding: '12px', background: '#f8fafc', border: 'none', borderTop: '1px solid #e2e8f0', color: '#475569', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer', borderBottomLeftRadius: '10px', borderBottomRightRadius: '10px' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={(e) => e.currentTarget.style.background = '#f8fafc'}>
                                                View Staff Details <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* ========================================== */}
                        {/* ACADEMIC DEPARTMENTS SECTION               */}
                        {/* ========================================== */}
                        <section>
                            <h2 style={{ margin: '0 0 15px 0', color: '#0f172a', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                                <Building2 size={22} color="#0284c7" /> Academic Departments
                            </h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                                {departmentsData.map((dept, index) => {
                                    const { inchargeName, inchargeLabel, stat1, stat2 } = getDeptStats(dept.name);

                                    return (
                                        <div key={index} style={{ background: 'white', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', transition: 'all 0.2s', cursor: 'default' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#bae6fd'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}>
                                            <div style={{ padding: '15px', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                                <div style={{ background: '#f0f9ff', padding: '8px', borderRadius: '8px' }}><BookOpen size={18} color="#0284c7" /></div>
                                                <div>
                                                    <h3 style={{ margin: '0 0 4px 0', color: '#1e293b', fontSize: '1.05rem', fontWeight: '700' }}>{getFullName(dept.name)}</h3>
                                                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{formatShortName(dept.name)}</span>
                                                </div>
                                            </div>

                                            <div style={{ padding: '12px 15px', background: '#fcfcfc', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <UserCheck size={16} color="#475569" />
                                                <div>
                                                    <p style={{ margin: 0, fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>{inchargeLabel}</p>
                                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', fontWeight: '600' }}>{inchargeName}</p>
                                                </div>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '12px 15px' }}>
                                                <div style={{ textAlign: 'center' }}>
                                                    <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>{stat1.count}</p>
                                                    <p style={{ margin: 0, fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><stat1.icon size={12}/> {stat1.label}</p>
                                                </div>
                                                <div style={{ textAlign: 'center', borderLeft: '1px solid #f1f5f9', borderRight: '1px solid #f1f5f9' }}>
                                                    <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>{stat2.count}</p>
                                                    <p style={{ margin: 0, fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><stat2.icon size={12}/> {stat2.label}</p>
                                                </div>
                                                <div style={{ textAlign: 'center' }}>
                                                    <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>{dept.totalStudents}</p>
                                                    <p style={{ margin: 0, fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><GraduationCap size={12}/> Students</p>
                                                </div>
                                            </div>

                                            <button onClick={() => setSelectedDept(dept.name)} style={{ width: '100%', padding: '12px', background: '#f8fafc', border: 'none', borderTop: '1px solid #e2e8f0', color: '#0284c7', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer', borderBottomLeftRadius: '10px', borderBottomRightRadius: '10px' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f0f9ff'} onMouseLeave={(e) => e.currentTarget.style.background = '#f8fafc'}>
                                                View Department Details <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </>
                )}

                {/* ========================================== */}
                {/* DEPARTMENT DETAILS MODAL                   */}
                {/* ========================================== */}
                {selectedDept && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(2px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                        <div style={{ background: 'white', borderRadius: '10px', width: '90%', maxWidth: '750px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                            
                            <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', borderRadius: '10px 10px 0 0' }}>
                                <div>
                                    <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '700' }}>{getFullName(selectedDept)}</h4>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>Complete Staff Directory</p>
                                </div>
                                <button onClick={() => setSelectedDept(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                            </div>

                            <div style={{ overflowY: 'auto', padding: '20px' }}>
                                {getDeptStats(selectedDept).deptStaff.length === 0 ? (
                                    <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem', padding: '20px 0' }}>No staff assigned to this department yet.</p>
                                ) : (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '0.85rem' }}>
                                                <th style={{ padding: '10px', fontWeight: '700', width: '50px' }}>Sl No.</th>
                                                <th style={{ padding: '10px 15px', fontWeight: '700' }}>Staff Name</th>
                                                <th style={{ padding: '10px 15px', fontWeight: '700' }}>Emp ID</th>
                                                <th style={{ padding: '10px 15px', fontWeight: '700' }}>Designations & Roles</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {getDeptStats(selectedDept).deptStaff.map((staff, idx) => (
                                                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                    <td style={{ padding: '15px 10px', fontSize: '0.9rem', color: '#94a3b8', fontWeight: '600' }}>{idx + 1}</td>
                                                    <td style={{ padding: '15px' }}>
                                                        <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: '#1e293b' }}>{staff.name}</p>
                                                        <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={10}/> {staff.email}</p>
                                                    </td>
                                                    <td style={{ padding: '15px' }}>
                                                        {/* Employee ID container with Icon completely removed */}
                                                        <span style={{ fontSize: '0.8rem', color: '#475569', background: '#f1f5f9', padding: '4px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', fontWeight: '600', border: '1px solid #e2e8f0' }}>
                                                            {staff.empId}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '15px' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: ['hod', 'academic_incharge'].includes(staff.role) ? '#0369a1' : '#16a34a', background: ['hod', 'academic_incharge'].includes(staff.role) ? '#e0f2fe' : '#f0fdf4', padding: '4px 10px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '4px', border: `1px solid ${['hod', 'academic_incharge'].includes(staff.role) ? '#bae6fd' : '#bbf7d0'}` }}>
                                                                <Shield size={12}/> {formatRole(staff.role)} {staff.department !== formatShortName(selectedDept) && staff.department !== "Others" ? `(${formatShortName(staff.department)})` : ''}
                                                            </span>
                                                            
                                                            {staff.additionalRoles && staff.additionalRoles.length > 0 && (
                                                                <span style={{ fontSize: '0.7rem', fontWeight: '600', color: '#475569', background: '#f8fafc', padding: '2px 8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
                                                                    + {staff.additionalRoles.map(formatRole).join(', ')}
                                                                </span>
                                                            )}

                                                            {staff.secondaryDepartment && staff.secondaryDepartment !== "None" && (
                                                                <span style={{ fontSize: '0.7rem', fontWeight: '600', color: '#6d28d9', background: '#f5f3ff', padding: '2px 8px', borderRadius: '4px', border: '1px solid #ddd6fe', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                                    <Link size={10} /> Shared w/ {formatShortName(staff.secondaryDepartment) === formatShortName(selectedDept) ? formatShortName(staff.department) : formatShortName(staff.secondaryDepartment)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};

export default All_Departments;
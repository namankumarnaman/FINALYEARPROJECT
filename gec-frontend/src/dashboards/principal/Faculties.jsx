import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { UserPlus, Users, Trash2, Edit, Shield, Building, AlertCircle, CheckCircle, Search, Filter, X, Info } from "lucide-react";

// Helper: Generates a default password based on the selected role
const getDefaultPassword = (role) => {
    switch(role) {
        case 'faculty': return 'Faculty@123';
        case 'hod': return 'Hod@123';
        case 'technical_assistant': return 'Tech@123';
        case 'library': return 'Library@123';
        case 'academic_incharge': return 'Academic@123';
        case 'hostel': return 'Hostel@123';
        // 'Staff@123' removed as it is not needed
        default:
        break;
    }
};

const Faculties = () => {
    const { token } = useAuth();
    
    // State variables for storing staff data and UI states
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");

    // State variables for searching and filtering the staff table
    const [searchTerm, setSearchTerm] = useState("");
    const [filterDept, setFilterDept] = useState("All");
    const [filterRole, setFilterRole] = useState("All");

    // Modal (Popup) states for Create and Edit forms
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    
    // Initial blank state for the registration form
    const initialFormState = {
        name: "", empId: "", email: "", department: "CE", role: "faculty", additionalRoles: [], secondaryDepartment: "None"
    };
    const [formData, setFormData] = useState(initialFormState);
    const [formStatus, setFormStatus] = useState({ loading: false, error: "", success: "" });

    // 1. Fetch Existing Staff: Gets all staff members from the backend database
    const fetchStaff = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:5000/api/staff/all", { headers: { Authorization: `Bearer ${token}` } });
            setStaffList(response.data);
            setFetchError("");
        } catch (err) {
            setFetchError("Failed to load staff directory.");
        } finally { setLoading(false); }
    };

    // Run fetchStaff automatically when the page loads
    useEffect(() => {
        if (token) fetchStaff();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    // 2. Form Handlers: Updates the state whenever the user types something in the form
    const handleChange = (e) => {
        const { name, value } = e.target;
        let updatedData = { ...formData, [name]: value };

        if (name === "role") {
            // If the role is Library or Hostel, set department to "Others" and clear dual roles
            if (value === "library" || value === "hostel") {
                updatedData.department = "Others";
                updatedData.additionalRoles = [];
                updatedData.secondaryDepartment = "None";
            }
        }
        
        setFormData(updatedData);
        setFormStatus({ loading: false, error: "", success: "" });
    };

    // This function handles the checkbox for assigning dual roles (e.g., HOD also acting as Faculty)
    const handleDualRoleToggle = (roleValue) => {
        setFormData((prev) => {
            const hasRole = prev.additionalRoles.includes(roleValue);
            return { ...prev, additionalRoles: hasRole ? [] : [roleValue] };
        });
    };

    // 3. Submit: Handles both Registering new staff and Updating existing staff
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormStatus({ loading: true, error: "", success: "" });

        try {
            let response;
            // Remove "None" from secondary department before sending to backend
            const payload = { ...formData, secondaryDepartment: formData.secondaryDepartment === "None" ? "" : formData.secondaryDepartment };

            if (isEditing) {
                delete payload.empId; // Prevent changing Emp ID during edit
                response = await axios.put(`http://127.0.0.1:5000/api/staff/update/${editId}`, payload, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                // Auto-generate password based on role before sending to API
                payload.password = getDefaultPassword(payload.role);
                response = await axios.post("http://127.0.0.1:5000/api/staff/create", payload, { headers: { Authorization: `Bearer ${token}` } });
            }
            
            setFormStatus({ loading: false, error: "", success: response.data.message });
            fetchStaff(); // Refresh the table
            setTimeout(() => { closeModal(); }, 2000); // Close popup after 2 seconds
        } catch (err) {
            setFormStatus({ loading: false, error: err.response?.data?.message || "Operation failed.", success: "" });
        }
    };

    // 4. Delete Staff: Removes a staff member from the database
    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to remove ${name}?`)) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/staff/delete/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchStaff();
        } catch (err) { alert(err.response?.data?.message || "Failed to delete account."); }
    };

    // Opens the modal for adding a NEW staff member
    const openCreateModal = () => {
        setIsEditing(false);
        setFormData(initialFormState);
        setFormStatus({ loading: false, error: "", success: "" });
        setShowModal(true);
    };

    // Opens the modal for EDITING an existing staff member
    const openEditModal = (staff) => {
        setIsEditing(true);
        setEditId(staff._id);
        setFormData({
            name: staff.name, empId: staff.empId, email: staff.email, department: staff.department, 
            role: staff.role, additionalRoles: staff.additionalRoles || [], 
            secondaryDepartment: staff.secondaryDepartment || "None"
        });
        setFormStatus({ loading: false, error: "", success: "" });
        setShowModal(true);
    };

    // Closes the modal and resets the form
    const closeModal = () => { setShowModal(false); setFormData(initialFormState); };

    // Filters the staff list based on Search text, Department, and Role
    const filteredStaff = staffList.filter(staff => {
        const matchesSearch = staff.name.toLowerCase().includes(searchTerm.toLowerCase()) || staff.empId.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = filterDept === "All" || staff.department === filterDept || staff.secondaryDepartment === filterDept;
        const matchesRole = filterRole === "All" || staff.role === filterRole || (staff.additionalRoles && staff.additionalRoles.includes(filterRole));
        return matchesSearch && matchesDept && matchesRole;
    });

    // Formats the role strings to look nice in the table (e.g., 'hod' becomes 'HOD')
    const formatRole = (role) => {
        const roles = { 'faculty': 'Faculty', 'hod': 'HOD', 'academic_incharge': 'Academic Incharge', 'library': 'Library Admin', 'hostel': 'Hostel Admin', 'technical_assistant': 'Technical Assistant' };
        return roles[role] || role.toUpperCase();
    };

    return (
        <DashboardLayout title="Principal Dashboard" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div className="card-header" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Users size={22} color="#0284c7" />
                            <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>College Staff Directory</h4>
                        </div>
                        <button onClick={openCreateModal} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <UserPlus size={18} /> Register New Staff
                        </button>
                    </div>

                    {/* Filters Section */}
                    <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                            <input type="text" placeholder="Search Name or Emp ID..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <Filter size={16} color="#64748b" />
                            <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Departments</option><option value="CE">CE</option><option value="EE">EE</option><option value="ECE">ECE</option>
                                <option value="ME">ME</option><option value="CSE(DS)">CSE(DS)</option><option value="CECA">CECA</option>
                                <option value="Applied Science">Applied Science</option><option value="Others">Others</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px' }}>
                            <Shield size={16} color="#64748b" />
                            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '500' }}>
                                <option value="All">All Roles</option><option value="hod">HOD</option><option value="faculty">Faculty</option><option value="academic_incharge">Academic Incharge</option>
                                <option value="technical_assistant">Technical Assistant</option><option value="library">Library</option><option value="hostel">Hostel</option>
                            </select>
                        </div>
                    </div>

                    {/* Staff Table */}
                    <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
                        {loading ? <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>Loading directory...</p> : fetchError ? <p style={{ textAlign: 'center', color: '#ef4444', padding: '20px' }}>{fetchError}</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                                        <th style={{ padding: '15px', width: '60px' }}>Sl No.</th>
                                        <th style={{ padding: '15px' }}>Name</th>
                                        <th style={{ padding: '15px' }}>Emp ID</th>
                                        <th style={{ padding: '15px' }}>Department</th>
                                        <th style={{ padding: '15px' }}>Assigned Roles</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStaff.map((staff, index) => (
                                        <tr key={staff._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                            <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>
                                                {index + 1}
                                            </td>
                                            <td style={{ padding: '15px', fontWeight: '600', color: '#334155' }}>
                                                {staff.name} <br/><span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 'normal' }}>{staff.email}</span>
                                            </td>
                                            <td style={{ padding: '15px', color: '#475569' }}> {staff.empId}</td>
                                            <td style={{ padding: '15px', color: '#475569' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500' }}>
                                                        <Building size={16} color="#94a3b8"/> {staff.department}
                                                    </span>
                                                    {staff.secondaryDepartment && staff.secondaryDepartment !== "None" && (
                                                        <span style={{ fontSize: '0.8rem', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}>
                                                            + {staff.secondaryDepartment} (Secondary)
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ padding: '15px' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'flex-start' }}>
                                                    <span style={{ padding: '4px 10px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: '700', background: '#f0fdf4', color: '#16a34a', border: '1px solid #86efac' }}>
                                                        {formatRole(staff.role)}
                                                    </span>
                                                    {staff.additionalRoles?.map(r => (
                                                        <span key={r} style={{ padding: '2px 8px', borderRadius: '15px', fontSize: '0.75rem', fontWeight: '600', background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1' }}>
                                                            + {formatRole(r)}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td style={{ padding: '15px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                                                    <button onClick={() => openEditModal(staff)} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '8px', borderRadius: '6px', cursor: 'pointer' }} title="Edit Staff"><Edit size={16} /></button>
                                                    <button onClick={() => handleDelete(staff._id, staff.name)} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', padding: '8px', borderRadius: '6px', cursor: 'pointer' }} title="Delete Staff"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* CREATE / EDIT MODAL POPUP */}
                {showModal && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                        <div style={{ background: 'white', borderRadius: '12px', width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                            <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', position: 'sticky', top: 0, zIndex: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    {isEditing ? <Edit size={22} color="#0284c7" /> : <UserPlus size={22} color="#0284c7" />}
                                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>{isEditing ? "Update Staff Profile" : "Register Staff"}</h4>
                                </div>
                                <button onClick={closeModal} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={24} /></button>
                            </div>

                            <div style={{ padding: '25px' }}>
                                {formStatus.error && <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fca5a5', color: '#ef4444', borderRadius: '6px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertCircle size={18} /> {formStatus.error}</div>}
                                {formStatus.success && <div style={{ padding: '12px', background: '#f0fdf4', border: '1px solid #86efac', color: '#16a34a', borderRadius: '6px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={18} /> {formStatus.success}</div>}

                                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                                    <div style={{ gridColumn: '1 / -1' }}><label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>Full Name *</label><input type="text" name="name" value={formData.name} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} /></div>
                                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>Employee ID *</label><input type="text" name="empId" value={formData.empId} onChange={handleChange} required readOnly={isEditing} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: isEditing ? '#f1f5f9' : 'white' }} /></div>
                                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>Email Address *</label><input type="email" name="email" value={formData.email} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} /></div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>Primary Designation *</label>
                                        <select name="role" value={formData.role} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                                            <option value="hod">Head of Department (HOD)</option><option value="academic_incharge">Academic Incharge</option>
                                            <option value="faculty">Faculty</option><option value="technical_assistant">Technical Assistant</option>
                                            <option value="library">Library Admin</option><option value="hostel">Hostel Admin</option>
                                        </select>
                                    </div>

                                    {/* Primary Department */}
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>Primary Department *</label>
                                        <select name="department" value={formData.department} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                                            <option value="CE">CE</option><option value="EE">EE</option><option value="ECE">ECE</option>
                                            <option value="ME">ME</option><option value="CSE(DS)">CSE(DS)</option><option value="CECA">CECA</option>
                                            <option value="Applied Science">Applied Science</option><option value="Others">Others</option>
                                        </select>
                                    </div>

                                    {/* Secondary Department */}
                                    {['faculty', 'hod', 'academic_incharge', 'technical_assistant'].includes(formData.role) && (
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#0369a1', fontWeight: '600' }}>Secondary Department (Optional)</label>
                                            <select name="secondaryDepartment" value={formData.secondaryDepartment} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #7dd3fc', background: '#f0f9ff' }}>
                                                <option value="None">None</option>
                                                <option value="CE">CE</option><option value="EE">EE</option><option value="ECE">ECE</option>
                                                <option value="ME">ME</option><option value="CSE(DS)">CSE(DS)</option><option value="CECA">CECA</option>
                                                <option value="Applied Science">Applied Science</option>
                                            </select>
                                            <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>Select if the staff member also teaches or operates in another department.</p>
                                        </div>
                                    )}

                                    {/* DUAL ROLE UI - Only for HOD */}
                                    {/* This section allows the Principal to give an HOD extra access to the Faculty dashboard */}
                                    {formData.role === 'hod' && (
                                        <div style={{ gridColumn: '1 / -1', background: '#f0f9ff', padding: '15px', borderRadius: '8px', border: '1px dashed #7dd3fc' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#0369a1', fontWeight: '600' }}>
                                                <input type="checkbox" checked={formData.additionalRoles.includes('faculty')} onChange={() => handleDualRoleToggle('faculty')} /> Assign dual access as Faculty
                                            </label>
                                        </div>
                                    )}

                                    {/* ONLY INFO BOX FOR AUTO PASSWORD */}
                                    {!isEditing && (
                                        <div style={{ gridColumn: '1 / -1', background: '#eff6ff', border: '1px solid #bae6fd', padding: '15px', borderRadius: '8px', color: '#0369a1', fontSize: '0.9rem', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                            <Info size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
                                            <div>
                                                <strong>Login Information:</strong> The default password for this account will be set to <strong style={{ background: '#e0f2fe', padding: '2px 6px', borderRadius: '4px' }}>{getDefaultPassword(formData.role)}</strong>. The staff member can log in using their Email or Employee ID and should change this password immediately.
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '10px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                                        <button type="button" onClick={closeModal} style={{ background: 'transparent', color: '#64748b', border: 'none', padding: '12px 24px', cursor: 'pointer', marginRight: '10px' }}>Cancel</button>
                                        <button type="submit" disabled={formStatus.loading} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>
                                            {formStatus.loading ? 'Processing...' : isEditing ? 'Save Changes' : 'Confirm Registration'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default Faculties;
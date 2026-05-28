import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    User, Lock, Mail, Briefcase,
    ShieldCheck, Key, CheckCircle, XCircle, Edit3, Save, Upload, GraduationCap, Eye, EyeOff, Phone, Calendar, Trash2
} from "lucide-react";

const AcademicProfile = () => {
    const { token, user: authUser } = useAuth();
    const location = useLocation();
    
    // Default tab 'profile' rahega
    const [activeTab, setActiveTab] = useState(location.state?.activeTab === 'security' ? 'security' : 'profile');
    
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    
    const [editForm, setEditForm] = useState({ 
        name: "", mobile: "", qualification: "", email: "", empId: "", joiningDate: "", profilePhoto: null 
    });
    const [previewImage, setPreviewImage] = useState(null);
    const [profileMessage, setProfileMessage] = useState({ text: "", type: "" });

    // Hover state for delete photo button
    const [hoverDelete, setHoverDelete] = useState(false);
    const [isHoveringPhoto, setIsHoveringPhoto] = useState(false);

    const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({ text: "", type: "" });

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const fetchProfile = async () => {
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/auth/me", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProfileData(res.data);

            // Navbar (DashboardLayout) update logic
            const photoPath = res.data.profilePhoto || res.data.profilePicUrl;
            if (photoPath) {
                localStorage.setItem('userProfilePic', photoPath);
                window.dispatchEvent(new Event('profilePicUpdated'));
            }
            
            const formattedDate = res.data.joiningDate ? new Date(res.data.joiningDate).toISOString().split('T')[0] : "";

            setEditForm({ 
                name: res.data.name || "",
                mobile: res.data.mobile || "",
                qualification: res.data.qualification || "", 
                email: res.data.email || "",
                empId: res.data.empId || "",
                joiningDate: formattedDate,
                profilePhoto: null 
            });
        } catch (err) {
            console.error("Failed to fetch profile details", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchProfile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const handleEditChange = (e) => {
        setEditForm({ ...editForm, [e.target.name]: e.target.value });
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setEditForm({ ...editForm, profilePhoto: file });
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    // Handle Photo Deletion
    const handlePhotoDelete = async () => {
        if (!window.confirm("Are you sure you want to remove your profile photo?")) return;
        
        try {
            await axios.delete("http://127.0.0.1:5000/api/auth/delete-photo", {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setProfileMessage({ text: 'Profile photo removed!', type: 'success' });
            setTimeout(() => setProfileMessage({ text: "", type: "" }), 3000);
            
            // Clean local data
            setPreviewImage(null);
            setProfileData(prev => ({ ...prev, profilePhoto: "", profilePicUrl: "" }));
            
            // Dispatch event to notify DashboardLayout
            localStorage.removeItem('userProfilePic');
            window.dispatchEvent(new Event('profilePicUpdated'));
    
        } catch (error) {
            setProfileMessage({ text: 'Failed to remove photo.', type: 'error' });
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setProfileMessage({ text: "Saving changes...", type: "success" });
        
        try {
            const formData = new FormData();
            formData.append("name", editForm.name);
            formData.append("mobile", editForm.mobile);
            formData.append("qualification", editForm.qualification);
            formData.append("email", editForm.email);
            formData.append("empId", editForm.empId);
            
            if (editForm.joiningDate) {
                formData.append("joiningDate", editForm.joiningDate);
            }
            if (editForm.profilePhoto) {
                formData.append("profilePhoto", editForm.profilePhoto);
            }

            await axios.put("http://127.0.0.1:5000/api/auth/update-profile", formData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            await fetchProfile(); 
            setIsEditing(false);
            setPreviewImage(null); 
            
            setProfileMessage({ text: "Profile updated successfully!", type: "success" });
            setTimeout(() => setProfileMessage({ text: "", type: "" }), 3000);
        } catch (err) {
            setProfileMessage({ text: err.response?.data?.message || "Failed to update profile.", type: "error" });
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setPasswordMessage({ text: "", type: "" });

        const currentPwd = passwordData.currentPassword.trim();
        const newPwd = passwordData.newPassword.trim();
        const confPwd = passwordData.confirmPassword.trim();

        if (newPwd !== confPwd) {
            return setPasswordMessage({ text: "New password and confirm password do not match.", type: "error" });
        }
        if (newPwd.length < 6) {
            return setPasswordMessage({ text: "Password must be at least 6 characters long.", type: "error" });
        }

        setIsSubmittingPassword(true);
        try {
            const res = await axios.put("http://127.0.0.1:5000/api/auth/change-password", {
                currentPassword: currentPwd,
                newPassword: newPwd
            }, { headers: { Authorization: `Bearer ${token}` } });

            setPasswordMessage({ text: res.data.message || "Password updated successfully!", type: "success" });
            setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
            setShowCurrentPassword(false); setShowNewPassword(false); setShowConfirmPassword(false);
        } catch (err) {
            setPasswordMessage({ text: err.response?.data?.message || "Failed to update password. Incorrect current password.", type: "error" });
        } finally {
            setIsSubmittingPassword(false);
        }
    };

    if (loading) return <DashboardLayout title="My Profile & Settings" role="academic_incharge"><div style={{ padding: '50px', textAlign: 'center' }}>Loading profile data...</div></DashboardLayout>;

    const displayName = profileData?.name || authUser?.name || "Not Available";
    const displayEmail = profileData?.email || authUser?.email || "Not Available";
    const displayDept = profileData?.department || authUser?.department || "Academic Department";
    const displayQual = profileData?.qualification || "Add your qualification";
    const displayEmpId = profileData?.empId || authUser?.empId || "EMP-NOT-FOUND"; 
    const displayMobile = profileData?.mobile || "Not Added";
    
    const displayJoinDate = profileData?.joiningDate 
        ? new Date(profileData.joiningDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) 
        : "Not Available";

    const dbPhoto = profileData?.profilePhoto || profileData?.profilePicUrl;
    const displayPhoto = previewImage || (dbPhoto ? `http://127.0.0.1:5000${dbPhoto}` : null);

    return (
        <DashboardLayout title="My Profile & Settings" role="academic_incharge">
            <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                
                {/* Left Column: Profile Card */}
                <div style={{ flex: '1', minWidth: '300px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div style={{ background: '#0284c7', height: '100px' }}></div>
                    <div style={{ padding: '0 20px 20px 20px', textAlign: 'center', marginTop: '-50px' }}>
                        
                        {/* Photo Container with Hover Effect for Deletion */}
                        <div 
                            style={{ width: '100px', height: '100px', background: 'white', borderRadius: '50%', margin: '0 auto', border: '4px solid white', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'relative' }}
                            onMouseEnter={() => setIsHoveringPhoto(true)}
                            onMouseLeave={() => setIsHoveringPhoto(false)}
                        >
                            <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden' }}>
                                {displayPhoto ? (
                                    <img src={displayPhoto} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', background: '#e0f2fe', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#0284c7', fontSize: '2rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                        {displayName.charAt(0)}
                                    </div>
                                )}
                            </div>

                            {/* Professional Remove Photo Button with Tooltip */}
                            {dbPhoto && !previewImage && isHoveringPhoto && (
                                <div 
                                    style={{ position: 'absolute', bottom: '-5px', right: '-5px', zIndex: 2 }}
                                    onMouseEnter={() => setHoverDelete(true)}
                                    onMouseLeave={() => setHoverDelete(false)}
                                >
                                    {hoverDelete && (
                                        <span style={{
                                            position: 'absolute',
                                            bottom: '35px',
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            background: '#1e293b',
                                            color: 'white',
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            whiteSpace: 'nowrap',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                            pointerEvents: 'none'
                                        }}>
                                            Remove Photo
                                        </span>
                                    )}
                                    <button 
                                        onClick={handlePhotoDelete}
                                        style={{ 
                                            background: hoverDelete ? '#dc2626' : '#ef4444', 
                                            color: 'white', 
                                            border: 'none', 
                                            borderRadius: '50%', 
                                            padding: '8px', 
                                            cursor: 'pointer', 
                                            boxShadow: '0 2px 5px rgba(0,0,0,0.2)', 
                                            transition: '0.2s ease', 
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                      >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            )}
                        </div>

                        <h3 style={{ margin: '15px 0 5px 0', color: '#0f172a', fontSize: '1.3rem' }}>{displayName}</h3>
                        <p style={{ margin: 0, color: '#64748b', fontWeight: '500' }}>{displayQual}</p>
                        
                        {/* CHANGED TO ACADEMIC INCHARGE */}
                        <p style={{ margin: '5px 0 0 0', color: '#94a3b8', fontSize: '0.85rem', textTransform: 'capitalize' }}>Academic Incharge - {displayDept}</p>
                        
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#f0fdf4', color: '#16a34a', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', marginTop: '15px', border: '1px solid #bbf7d0' }}>
                            <ShieldCheck size={14}/> Authorized Account
                        </div>
                    </div>
                </div>

                {/* Right Column: Details and Settings */}
                <div style={{ flex: '2.5', minWidth: '400px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    
                    <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', overflowX: 'auto' }}>
                        <button 
                            onClick={() => setActiveTab("profile")}
                            style={{ flex: 1, minWidth: '150px', padding: '15px', background: 'transparent', border: 'none', borderBottom: activeTab === "profile" ? '3px solid #0284c7' : '3px solid transparent', color: activeTab === "profile" ? '#0284c7' : '#64748b', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s' }}
                        >
                            <User size={18}/> Profile Details
                        </button>
                        <button 
                            onClick={() => setActiveTab("security")}
                            style={{ flex: 1, minWidth: '150px', padding: '15px', background: 'transparent', border: 'none', borderBottom: activeTab === "security" ? '3px solid #0284c7' : '3px solid transparent', color: activeTab === "security" ? '#0284c7' : '#64748b', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s' }}
                        >
                            <Lock size={18}/> Security & Password
                        </button>
                    </div>

                    {/* Tab Content 1: Profile Details */}
                    {activeTab === "profile" && (
                        <div style={{ padding: '25px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>Personal Information</h4>
                                {!isEditing ? (
                                    <button onClick={() => setIsEditing(true)} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#f1f5f9', border: 'none', padding: '6px 12px', borderRadius: '6px', color: '#0f172a', fontWeight: '600', cursor: 'pointer' }}>
                                        <Edit3 size={16}/> Edit Profile
                                    </button>
                                ) : (
                                    <button onClick={() => setIsEditing(false)} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'white', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', color: '#64748b', fontWeight: '600', cursor: 'pointer' }}>
                                        Cancel
                                    </button>
                                )}
                            </div>

                            {profileMessage.text && (
                                <div style={{ background: profileMessage.type === 'success' ? '#f0fdf4' : '#fef2f2', border: `1px solid ${profileMessage.type === 'success' ? '#bbf7d0' : '#fca5a5'}`, color: profileMessage.type === 'success' ? '#16a34a' : '#dc2626', padding: '12px 15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '0.9rem' }}>
                                    {profileMessage.type === 'success' ? <CheckCircle size={18}/> : <XCircle size={18}/>}
                                    {profileMessage.text}
                                </div>
                            )}
                            
                            {isEditing ? (
                                <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>
                                                Full Name <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input type="text" name="name" value={editForm.name} onChange={handleEditChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>
                                                Qualification <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input type="text" name="qualification" value={editForm.qualification} onChange={handleEditChange} required placeholder="e.g. M.Tech, Ph.D" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>
                                                Email Address (Login ID) <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input type="email" name="email" value={editForm.email} onChange={handleEditChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>
                                                Contact Number <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input type="text" name="mobile" value={editForm.mobile} onChange={handleEditChange} required placeholder="Enter mobile number" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>
                                                Employee ID <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input type="text" name="empId" value={editForm.empId} onChange={handleEditChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>
                                                Date of Joining <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input type="date" name="joiningDate" value={editForm.joiningDate} onChange={handleEditChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', fontFamily: 'inherit' }} />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>
                                            Update Profile Photo
                                        </label>
                                        <div style={{ border: '2px dashed #cbd5e1', padding: '20px', borderRadius: '8px', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                            <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#e0f2fe', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                                                {previewImage ? <img src={previewImage} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/> : <Upload size={20} color="#0284c7"/>}
                                            </div>
                                            <div>
                                                <input type="file" id="photoUpload" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
                                                <label htmlFor="photoUpload" style={{ background: 'white', border: '1px solid #cbd5e1', padding: '6px 15px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', color: '#0f172a' }}>Choose Image</label>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '5px' }}>JPG, PNG or GIF (Max. 2MB)</div>
                                            </div>
                                        </div>
                                    </div>

                                    <button type="submit" style={{ background: '#0284c7', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '700', fontSize: '1rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', width: 'fit-content' }}>
                                        <Save size={18}/> Save All Changes
                                    </button>
                                </form>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600' }}>
                                            <User size={16}/> Full Name
                                        </div>
                                        <div style={{ color: '#0f172a', fontWeight: '600', fontSize: '1.05rem' }}>{displayName}</div>
                                    </div>

                                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600' }}>
                                            <GraduationCap size={16}/> Qualification
                                        </div>
                                        <div style={{ color: '#0f172a', fontWeight: '600', fontSize: '1.05rem' }}>{displayQual}</div>
                                    </div>

                                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600' }}>
                                            <Mail size={16}/> Email Address (Login ID)
                                        </div>
                                        <div style={{ color: '#0f172a', fontWeight: '600', fontSize: '1.05rem' }}>{displayEmail}</div>
                                    </div>
                                    
                                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600' }}>
                                            <Phone size={16}/> Contact Number
                                        </div>
                                        <div style={{ color: '#0f172a', fontWeight: '600', fontSize: '1.05rem' }}>{displayMobile}</div>
                                    </div>

                                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600' }}>
                                            <Briefcase size={16}/> Employee ID
                                        </div>
                                        <div style={{ color: '#0f172a', fontWeight: '600', fontSize: '1.05rem' }}>{displayEmpId}</div>
                                    </div>

                                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600' }}>
                                            <Calendar size={16}/> Date of Joining
                                        </div>
                                        <div style={{ color: '#0f172a', fontWeight: '600', fontSize: '1.05rem' }}>{displayJoinDate}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab Content 2: Change Password */}
                    {activeTab === "security" && (
                        <div style={{ padding: '25px' }}>
                            <h4 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Key size={20} color="#0284c7"/> Update Password
                            </h4>

                            {passwordMessage.text && (
                                <div style={{ background: passwordMessage.type === 'success' ? '#f0fdf4' : '#fef2f2', border: `1px solid ${passwordMessage.type === 'success' ? '#bbf7d0' : '#fca5a5'}`, color: passwordMessage.type === 'success' ? '#16a34a' : '#dc2626', padding: '12px 15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '0.9rem' }}>
                                    {passwordMessage.type === 'success' ? <CheckCircle size={18}/> : <XCircle size={18}/>}
                                    {passwordMessage.text}
                                </div>
                            )}

                            <form onSubmit={handlePasswordUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' }}>
                                <div style={{ position: 'relative' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Current Password <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input type={showCurrentPassword ? "text" : "password"} name="currentPassword" value={passwordData.currentPassword} onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})} required placeholder="Enter your current password" style={{ width: '100%', padding: '12px 40px 12px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                    <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} style={{ position: 'absolute', right: '12px', top: '38px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>{showCurrentPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
                                </div>
                                <div style={{ borderTop: '1px solid #e2e8f0', margin: '5px 0' }}></div>
                                <div style={{ position: 'relative' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>New Password <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input type={showNewPassword ? "text" : "password"} name="newPassword" value={passwordData.newPassword} onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})} required placeholder="Minimum 6 characters" style={{ width: '100%', padding: '12px 40px 12px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                    <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} style={{ position: 'absolute', right: '12px', top: '38px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>{showNewPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Confirm New Password <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})} required placeholder="Type new password again" style={{ width: '100%', padding: '12px 40px 12px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' }} />
                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ position: 'absolute', right: '12px', top: '38px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>{showConfirmPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
                                </div>
                                <button type="submit" disabled={isSubmittingPassword} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: '700', fontSize: '1rem', cursor: isSubmittingPassword ? 'not-allowed' : 'pointer', marginTop: '10px', opacity: isSubmittingPassword ? 0.7 : 1, transition: '0.2s' }}>
                                    {isSubmittingPassword ? 'Updating Password...' : 'Save New Password'}
                                </button>
                            </form>
                        </div>
                    )}
                </div>

            </div>
        </DashboardLayout>
    );
};

export default AcademicProfile;
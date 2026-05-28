import { useState, useRef, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { User, Mail, Phone, MapPin, Camera, Edit2, Save, BookOpen, Calendar, GraduationCap, Check, X, Award, Lock, Eye, EyeOff, Shield, Trash2, Hash } from "lucide-react";

const MyProfile = () => {
  const { token, user } = useAuth();

  const [activeTab, setActiveTab] = useState("info"); 
  const [isEditing, setIsEditing] = useState(false);

  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });

  const fileInputRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  
  const [hoverDelete, setHoverDelete] = useState(false);
  const [isHoveringPhoto, setIsHoveringPhoto] = useState(false); 

  // FIX: State to track if Roll No is already saved
  const [isRollNoFixed, setIsRollNoFixed] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || "",
    regNo: user?.regNo || user?.userId || "",
    branch: user?.branch || user?.department || "N/A",
    session: user?.session || "N/A",
    gender: user?.gender || "N/A",
    dob: user?.dob || "N/A", 
    profilePic: user?.profilePic || "",

    // FIX: Added rollNo
    rollNo: user?.rollNo || "N/A",
    email: user?.email || "",
    mobile: user?.mobile || "",
    semester: user?.semester || "",
    cgpa: user?.cgpa || "",
    fathersName: user?.fathersName || "",
    mothersName: user?.mothersName || "",
    parentMobile: user?.parentMobile || "",
    address: user?.address || ""
  });

  const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:5000/api/student/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data) {
          setProfile(prev => ({ ...prev, ...res.data }));
          
          // Agar roll no pehle se DB me maujood hai (N/A ya blank nahi hai), toh usko fixed kar do
          if (res.data.rollNo && res.data.rollNo !== 'N/A' && res.data.rollNo.trim() !== '') {
              setIsRollNoFixed(true);
          }

          if(res.data.profilePic) {
            localStorage.setItem('userProfilePic', res.data.profilePic);
            window.dispatchEvent(new Event('profilePicUpdated'));
          }
        }
      } catch (error) {
        console.log("Using context data as fallback");
      } finally {
        setPageLoading(false);
      }
    };

    if (token) fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const cancelPhotoSelection = () => {
    setSelectedFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePhotoUpload = async () => {
    if (!selectedFile) return;
    setLoadingPhoto(true);

    const formData = new FormData();
    formData.append("profilePic", selectedFile);

    try {
      const res = await axios.post("http://127.0.0.1:5000/api/student/upload-photo", formData, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" }
      });

      showMessage('Profile photo updated successfully!', 'success');
      setProfile(prev => ({ ...prev, profilePic: res.data.profilePic }));
      
      localStorage.setItem('userProfilePic', res.data.profilePic);
      window.dispatchEvent(new Event('profilePicUpdated'));

      setSelectedFile(null);
      setImagePreview(null);
    } catch (error) {
      showMessage(error.response?.data?.message || 'Failed to update photo.', 'error');
    } finally {
      setLoadingPhoto(false);
    }
  };

  const handlePhotoDelete = async () => {
    if (!window.confirm("Are you sure you want to remove your profile photo?")) return;
    
    try {
        await axios.delete("http://127.0.0.1:5000/api/student/delete-photo", {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        showMessage('Profile photo removed!', 'success');
        setProfile(prev => ({ ...prev, profilePic: "" }));
        
        localStorage.removeItem('userProfilePic');
        window.dispatchEvent(new Event('profilePicUpdated'));

    } catch (error) {
        showMessage('Failed to remove photo.', 'error');
    }
  };

  const handleDetailsSave = async () => {
    setLoadingDetails(true);
    try {
      const updateData = {
        rollNo: profile.rollNo, // Naya Roll No bhejna hai
        email: profile.email,
        mobile: profile.mobile,
        semester: profile.semester,
        cgpa: profile.cgpa,
        fathersName: profile.fathersName,
        mothersName: profile.mothersName,
        parentMobile: profile.parentMobile,
        address: profile.address
      };

      await axios.put("http://127.0.0.1:5000/api/student/update-profile", updateData, {
          headers: { Authorization: `Bearer ${token}` }
      });

      // Agar user ne first time roll no dala hai, to ab usko lock kar do
      if (profile.rollNo && profile.rollNo !== 'N/A' && profile.rollNo.trim() !== '') {
          setIsRollNoFixed(true);
      }

      setIsEditing(false);
      showMessage('Student information updated successfully!', 'success');
    } catch (error) {
      showMessage('Failed to update details.', 'error');
    } finally {
      setLoadingDetails(false);
    }
  };

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return showMessage('New passwords do not match!', 'error');
    }

    setLoadingPassword(true);
    try {
      await axios.post("http://127.0.0.1:5000/api/auth/change-password", passwordData, {
          headers: { Authorization: `Bearer ${token}` }
      });

      showMessage('Password changed successfully!', 'success');
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      showMessage(error.response?.data?.message || 'Failed to change password.', 'error');
    } finally {
      setLoadingPassword(false);
    }
  };

  // FIX: Function to format DOB from YYYY-MM-DD to DD-MM-YYYY
  const formatDOB = (dobString) => {
    if (!dobString || dobString === "N/A") return "N/A";
    const parts = dobString.split("-");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`; // DD-MM-YYYY (ya DD:MM:YYYY chahiye to yaha colon laga lijiye)
    }
    return dobString;
  };

  if (pageLoading) {
    return (
      <DashboardLayout title="My Profile" role="student">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <h3 style={{ color: '#64748b' }}>Loading Profile Data...</h3>
        </div>
      </DashboardLayout>
    );
  }

  const displayImage = imagePreview 
    ? imagePreview 
    : (profile.profilePic ? `http://127.0.0.1:5000${profile.profilePic}` : null);

  return (
    <DashboardLayout title="My Profile" role="student">
      <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" style={{ display: 'none' }} />

      {message.text && (
        <div style={{
          padding: '12px 20px', marginBottom: '20px', borderRadius: '8px', color: 'white',
          background: message.type === 'success' ? '#10b981' : '#ef4444',
          display: 'flex', alignItems: 'center', fontWeight: '500', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
        }}>
          {message.text}
        </div>
      )}

      <div className="dashboard-grid" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

        <div className="left-col" style={{ flex: '1', minWidth: '300px' }}>
          <div className="card" style={{ background: 'white', borderRadius: '12px', textAlign: 'center', padding: '30px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>

            <div 
              style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 15px auto' }}
              onMouseEnter={() => setIsHoveringPhoto(true)}
              onMouseLeave={() => setIsHoveringPhoto(false)}
            >
              {displayImage ? (
                <img src={displayImage} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '4px solid #0284c7' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 'bold', border: '4px solid #0284c7' }}>
                  {profile.name ? profile.name.charAt(0) : "U"}
                </div>
              )}

              <button
                onClick={() => fileInputRef.current.click()}
                title="Change Photo"
                style={{ position: 'absolute', bottom: '5px', right: '5px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)', transition: '0.3s', zIndex: 2 }}>
                <Camera size={16} />
              </button>

              {profile.profilePic && !imagePreview && isHoveringPhoto && (
                  <div 
                    style={{ position: 'absolute', bottom: '5px', left: '5px', zIndex: 2 }}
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
                          <Trash2 size={16} />
                      </button>
                  </div>
              )}
            </div>

            {selectedFile && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
                <button onClick={handlePhotoUpload} disabled={loadingPhoto} style={{ background: '#10b981', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem' }}>
                  <Check size={14} /> {loadingPhoto ? "Saving..." : "Save Photo"}
                </button>
                <button onClick={cancelPhotoSelection} disabled={loadingPhoto} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem' }}>
                  <X size={14} /> Cancel
                </button>
              </div>
            )}

            <h2 style={{ color: '#1e293b', marginBottom: '5px' }}>{profile.name}</h2>
            <p style={{ color: '#0284c7', fontWeight: '700', marginBottom: '20px' }}>Reg No: {profile.regNo}</p>

            <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontSize: '0.9rem', lineHeight: '1.4' }}>
                <BookOpen size={16} color="#0284c7" style={{ flexShrink: 0 }} /> <strong>Branch:</strong> {profile.branch}
              </div>
              
              {/* FIX: Roll No inserted right after Branch */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontSize: '0.9rem' }}>
                <Hash size={16} color="#0284c7" /> <strong>Roll No:</strong> {profile.rollNo}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontSize: '0.9rem' }}>
                {/* FIX: Formatted DOB to DD-MM-YYYY */}
                <Calendar size={16} color="#0284c7" /> <strong>Date of Birth:</strong> {formatDOB(profile.dob)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontSize: '0.9rem' }}>
                <GraduationCap size={16} color="#0284c7" /> <strong>Session:</strong> {profile.session}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontSize: '0.9rem' }}>
                <User size={16} color="#0284c7" /> <strong>Gender:</strong> {profile.gender}
              </div>
            </div>
          </div>
        </div>

        <div className="right-col" style={{ flex: '2', minWidth: '400px' }}>
          <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>

            <div style={{ display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: '25px' }}>
              <button
                onClick={() => setActiveTab('info')}
                style={{ flex: 1, padding: '12px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', color: activeTab === 'info' ? '#0284c7' : '#64748b', borderBottom: activeTab === 'info' ? '3px solid #0284c7' : '3px solid transparent', transition: '0.2s' }}
              >
                Student Information
              </button>
              <button
                onClick={() => setActiveTab('password')}
                style={{ flex: 1, padding: '12px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', color: activeTab === 'password' ? '#0f172a' : '#64748b', borderBottom: activeTab === 'password' ? '3px solid #0f172a' : '3px solid transparent', transition: '0.2s' }}
              >
                Change Password
              </button>
            </div>

            {activeTab === 'info' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>Personal Details</h4>
                  {!isEditing ? (
                    <button onClick={() => setIsEditing(true)} style={{ background: '#e0f2fe', color: '#0284c7', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <Edit2 size={16} /> Edit Details
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => setIsEditing(false)} style={{ background: '#f1f5f9', color: '#64748b', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
                      <button onClick={handleDetailsSave} disabled={loadingDetails} style={{ background: '#10b981', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {loadingDetails ? 'Saving...' : <><Save size={16} /> Save</>}
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ background: '#fffbeb', borderLeft: '4px solid #f59e0b', padding: '12px 15px', borderRadius: '6px', marginBottom: '20px' }}>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#92400e', lineHeight: '1.5' }}>
                    <strong>⚠️ Mandatory Update:</strong> To avoid any discrepancies in your academic records, kindly update your <strong>Current CGPA</strong> and <strong>Semester</strong> as soon as your latest results are published.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

                  {/* FIX: Roll No Editable Input (Locks after saving) */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>
                        Roll No {isRollNoFixed ? <span style={{color: '#ef4444', fontSize: '0.75rem'}}>(Fixed)</span> : <span style={{color: '#ef4444'}}>*</span>}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Hash size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input 
                          type="text" 
                          name="rollNo" 
                          value={profile.rollNo === 'N/A' ? '' : profile.rollNo} 
                          onChange={handleChange} 
                          readOnly={!isEditing || isRollNoFixed} 
                          placeholder="e.g. 45"
                          style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing && !isRollNoFixed ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing && !isRollNoFixed ? 'white' : '#f8fafc', color: isEditing && !isRollNoFixed ? '#000' : '#475569', outline: 'none' }} 
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Current Semester</label>
                    <div style={{ position: 'relative' }}>
                      <GraduationCap size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type="text" name="semester" value={profile.semester} onChange={handleChange} readOnly={!isEditing} style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none' }} />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Current CGPA</label>
                    <div style={{ position: 'relative' }}>
                      <Award size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type="number" step="0.01" name="cgpa" value={profile.cgpa} onChange={handleChange} readOnly={!isEditing} style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none' }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Email ID</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type="email" name="email" value={profile.email} onChange={handleChange} readOnly={!isEditing} style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none' }} />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Mobile Number</label>
                    <div style={{ position: 'relative' }}>
                      <Phone size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type="tel" name="mobile" value={profile.mobile} onChange={handleChange} readOnly={!isEditing} style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none' }} />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Father's Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type="text" name="fathersName" value={profile.fathersName} onChange={handleChange} readOnly={!isEditing} style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none' }} />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Mother's Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type="text" name="mothersName" value={profile.mothersName} onChange={handleChange} readOnly={!isEditing} style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none' }} />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Parent's Mobile No.</label>
                    <div style={{ position: 'relative' }}>
                      <Phone size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type="tel" name="parentMobile" value={profile.parentMobile} onChange={handleChange} readOnly={!isEditing} style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none' }} />
                    </div>
                  </div>
                  <div style={{ gridColumn: '1 / span 2' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Permanent Address</label>
                    <div style={{ position: 'relative' }}>
                      <MapPin size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <textarea name="address" value={profile.address} onChange={handleChange} readOnly={!isEditing} rows="2" style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '6px', border: isEditing ? '1px solid #cbd5e1' : '1px solid transparent', background: isEditing ? 'white' : '#f8fafc', color: isEditing ? '#000' : '#475569', outline: 'none', resize: 'none' }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CHANGE PASSWORD */}
            {activeTab === 'password' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                  <Shield size={20} color="#0f172a" />
                  <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>Secure Your Account</h4>
                </div>

                <form onSubmit={submitPasswordChange} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Current Password</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                      <input type={showPassword ? "text" : "password"} name="currentPassword" required value={passwordData.currentPassword} onChange={handlePasswordChange} style={{ width: '100%', padding: '10px 40px 10px 35px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>New Password</label>
                      <div style={{ position: 'relative' }}>
                        <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                        <input type={showPassword ? "text" : "password"} name="newPassword" required value={passwordData.newPassword} onChange={handlePasswordChange} style={{ width: '100%', padding: '10px 40px 10px 35px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Confirm New Password</label>
                      <div style={{ position: 'relative' }}>
                        <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                        <input type={showPassword ? "text" : "password"} name="confirmPassword" required value={passwordData.confirmPassword} onChange={handlePasswordChange} style={{ width: '100%', padding: '10px 40px 10px 35px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', marginTop: '10px' }}>
                    <button type="submit" disabled={loadingPassword} style={{ background: '#0f172a', color: 'white', border: 'none', padding: '10px 25px', borderRadius: '6px', fontWeight: 'bold', cursor: loadingPassword ? 'not-allowed' : 'pointer' }}>
                      {loadingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyProfile;
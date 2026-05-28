import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
  Check, BookOpen, Trash2, Clock, CheckCircle,XCircle, 
  User, Loader2, Building, AlertCircle 
} from "lucide-react";

const HodAssignClasses = () => {
  const { token, user } = useAuth();

  // States for Dropdowns
  const [faculties, setFaculties] = useState({});
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // Form States
  const [selectedDept, setSelectedDept] = useState(user?.department === 'CECA' ? 'CECA' : user?.department || 'CE');
  const [selectedSem, setSelectedSem] = useState("1");
  const [selectedSub, setSelectedSub] = useState("");
  const [selectedFac, setSelectedFac] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingTable, setLoadingTable] = useState(true);

  const allowedDepts = (user?.department === 'CE' || user?.department === 'CECA')
    ? ['CE', 'CECA']
    : [user?.department];

  const fetchStaff = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/staff/all", {
        headers: { Authorization: `Bearer ${token}` }
      });

      const teachingStaff = res.data.filter(s =>
        s.role === 'faculty' || s.role === 'technical_assistant' || s.additionalRoles?.includes('faculty')
      );

      const grouped = teachingStaff.reduce((acc, staff) => {
        const dept = staff.department || "Other";
        if (!acc[dept]) acc[dept] = [];
        acc[dept].push(staff);
        return acc;
      }, {});

      setFaculties(grouped);
    } catch (err) {
      console.error("Failed to load staff", err);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1:5000/api/academic/subjects?branch=${selectedDept}&semester=${selectedSem}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(res.data);
      if (res.data.length > 0) setSelectedSub(res.data[0]._id);
      else setSelectedSub("");
    } catch (err) {
      console.error("Failed to load subjects", err);
    }
  };

  const fetchAssignments = async () => {
    try {
      setLoadingTable(true);
      const res = await axios.get(`http://127.0.0.1:5000/api/academic/department-assignments?branch=${selectedDept}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAssignments(res.data);
    } catch (err) {
      console.error("Failed to load assignments", err);
    } finally {
      setLoadingTable(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchStaff();
      fetchAssignments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, selectedDept]);

  useEffect(() => {
    if (token) fetchSubjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDept, selectedSem, token]);

  const handleAssign = async () => {
    if (!selectedSub || !selectedFac) return alert("Please select both Subject and Faculty!");
    setLoading(true);
    try {
      await axios.post("http://127.0.0.1:5000/api/academic/assign-class", {
        subjectId: selectedSub,
        facultyId: selectedFac,
        branch: selectedDept,
        semester: selectedSem
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Subject assigned successfully! Waiting for faculty approval.");
      fetchAssignments(); // Refresh table
    } catch (err) {
      alert(err.response?.data?.message || "Failed to assign subject.");
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (id) => {
    if (window.confirm("Are you sure you want to revoke this assignment request?")) {
      try {
        await axios.delete(`http://127.0.0.1:5000/api/academic/revoke/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAssignments(assignments.filter(a => a._id !== id));
      } catch (err) {
        alert("Failed to revoke assignment.");
      }
    }
  };

  // 🌟 THEME: Professional Form Controls
  const selectStyle = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#0f172a',
    fontSize: '0.95rem',
    fontWeight: '600',
    outline: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  };

  return (
    <DashboardLayout title="Assign Classes & Subjects" role="hod">

      <style>{`
        .panel-card { background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); overflow: hidden; margin-bottom: 24px; }
        .panel-header { padding: 20px 24px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; gap: 12px; background: #fafafa; }
        .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; padding: 24px; }
        .input-label { display: block; font-size: 0.8rem; font-weight: 700; color: #64748b; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
        
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
        .custom-table th { padding: 16px 24px; background: #f8fafc; color: #475569; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; }
        .custom-table td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; color: #334155; }
        .custom-table tr:hover td { background: #f8fafc; }
        .custom-table tr:last-child td { border-bottom: none; }
        
        .badge { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 700; }
        .badge-pending { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }
        .badge-assigned { background: #dcfce7; color: #16a34a; border: 1px solid #bbf7d0; }
        .badge-rejected { background: #fef2f2; color: #dc2626; border: 1px solid #fca5a5; }

        .btn-revoke { background: #ffffff; border: 1px solid #fca5a5; color: #dc2626; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 0.85rem; transition: 0.2s; }
        .btn-revoke:hover { background: #fef2f2; border-color: #ef4444; }
      `}</style>

      {/* 🌟 1. ALLOCATION CONTROL PANEL */}
      <div className="panel-card">
        <div className="panel-header">
          <BookOpen size={22} color="#4f46e5" />
          <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '800' }}>Subject Allocation Control</h3>
        </div>

        <div className="form-grid">
          <div>
            <label className="input-label">Target Branch</label>
            <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} style={selectStyle}>
              {allowedDepts.map(d => <option key={d} value={d}>{d} Department</option>)}
            </select>
          </div>

          <div>
            <label className="input-label">Semester</label>
            <select value={selectedSem} onChange={(e) => setSelectedSem(e.target.value)} style={selectStyle}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => <option key={sem} value={sem}>{sem}th Semester</option>)}
            </select>
          </div>

          <div>
            <label className="input-label">Select Subject</label>
            <select value={selectedSub} onChange={(e) => setSelectedSub(e.target.value)} style={selectStyle}>
              <option value="" disabled style={{ color: '#94a3b8' }}>-- Choose Subject --</option>
              {subjects.map(sub => (
                <option key={sub._id} value={sub._id}>
                  {sub.subjectCode} - {sub.subjectName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">Assign To (Faculty/TA)</label>
            <select value={selectedFac} onChange={(e) => setSelectedFac(e.target.value)} style={selectStyle}>
              <option value="" disabled style={{ color: '#94a3b8' }}>-- Select Teacher --</option>
              {Object.keys(faculties).sort().map(deptName => (
                <optgroup
                  key={deptName}
                  label={`${deptName} Department`}
                  style={{ background: '#e0f2fe', fontStyle: 'normal', fontWeight: '800', color: '#0284c7' }}
                >
                  {faculties[deptName].map(fac => (
                    <option key={fac._id} value={fac._id} style={{ background: '#ffffff', color: '#0f172a', fontWeight: '600' }}>
                      {fac.name} {fac.role === 'technical_assistant' ? '(TA)' : ''} - {fac.empId}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        <div style={{ padding: '0 24px 24px 24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            onClick={handleAssign} 
            disabled={loading} 
            style={{ 
              background: '#4f46e5', color: 'white', border: 'none', padding: '12px 24px', 
              borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', 
              display: 'flex', gap: '8px', alignItems: 'center', fontWeight: '700', 
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)', transition: '0.2s' 
            }}
          >
            {loading ? <Loader2 size={18} className="animate-spin"/> : <Check size={18} />} 
            {loading ? "Processing Request..." : "Send Assignment Request"}
          </button>
        </div>
      </div>

      {/* 🌟 2. LIVE ALLOCATION TRACKING TABLE */}
      <div className="panel-card">
        <div className="panel-header" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Building size={22} color="#0f172a" />
            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '800' }}>Live Tracking: {selectedDept} Department</h3>
          </div>
          <span style={{ background: '#f1f5f9', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', color: '#64748b' }}>
            Total Records: {assignments.length}
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          {loadingTable ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto 12px auto', color: '#4f46e5' }} />
              <p style={{ fontWeight: '600' }}>Fetching allocations from database...</p>
            </div>
          ) : assignments.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', background: '#fafafa' }}>
              <AlertCircle size={40} color="#94a3b8" style={{ margin: '0 auto 12px auto' }} />
              <h4 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '1.1rem', fontWeight: '800' }}>No Assignments Found</h4>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>You haven't requested any subject assignments for this branch yet.</p>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Sem</th>
                  <th>Subject Details</th>
                  <th>Target Faculty</th>
                  <th>Assignment Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((asg) => (
                  <tr key={asg._id}>
                    
                    {/* SEMESTER */}
                    <td>
                      <span style={{ background: '#f1f5f9', padding: '6px 12px', borderRadius: '6px', fontWeight: '800', color: '#0f172a' }}>
                        Sem {asg.semester}
                      </span>
                    </td>
                    
                    {/* SUBJECT DETAILS */}
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontWeight: '800', color: '#0f172a', fontSize: '1rem' }}>{asg.subject?.subjectName || "Subject Not Found"}</span>
                        <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>CODE: {asg.subject?.subjectCode || "N/A"}</span>
                      </div>
                    </td>
                    
                    {/* TARGET FACULTY */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '36px', height: '36px', background: '#e0f2fe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <User size={18} color="#0284c7" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: '700', color: '#0f172a' }}>{asg.faculty?.name || "Unknown Faculty"}</span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>EMP ID: {asg.faculty?.empId || "N/A"}</span>
                        </div>
                      </div>
                    </td>
                    
                    {/* DYNAMIC ASSIGNMENT STATUS */}
                    <td>
                      {asg.status === 'Accepted' ? (
                        <span className="badge badge-assigned"><CheckCircle size={14} /> Assigned</span>
                      ) : asg.status === 'Rejected' ? (
                        <span className="badge badge-rejected"><XCircle size={14} /> Rejected</span>
                      ) : (
                        <span className="badge badge-pending"><Clock size={14} /> Pending Approval</span>
                      )}
                    </td>
                    
                    {/* ACTIONS */}
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn-revoke" onClick={() => handleRevoke(asg._id)}>
                        <Trash2 size={16} /> Revoke
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HodAssignClasses;
import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import {
  Search, Eye, Filter, Download, X, Award,
  User, Phone, Mail, GraduationCap, BookOpen, Book
} from "lucide-react";

const FacultyStudents = () => {
  const { token } = useAuth();

  // States
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState("All Branches");
  const [selectedSemester, setSelectedSemester] = useState("All Semesters");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Fetch Students from Backend
  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/academic/my-students", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching students:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Extract unique branches and semesters for dropdowns
  const branches = ["All Branches", ...new Set(students.map(s => s.branch))];
  const semesters = ["All Semesters", ...new Set(students.map(s => s.semester))];

  // Filtering Logic (Updated to search by Roll No too)
  const filteredStudents = students.filter(student => {
    const matchBranch = selectedBranch === "All Branches" || student.branch === selectedBranch;
    const matchSemester = selectedSemester === "All Semesters" || String(student.semester) === String(selectedSemester);
    const matchSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.regNo && student.regNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (student.rollNo && student.rollNo.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchBranch && matchSemester && matchSearch;
  });

  // Export to Excel (CSV format) - Smart ID handled
  const exportToExcel = () => {
    const headers = ["Sl No", "ID (Reg/Roll)", "Student Name", "Branch", "Semester", "Email ID", "Contact No", "CGPA", "Classes Attended", "Total Classes", "Attendance %", "Assigned Subjects"];

    const csvRows = filteredStudents.map((s, idx) => {
      // Smart ID for CSV
      const displayId = (s.regNo && s.regNo !== "N/A") 
          ? (s.rollNo ? `${s.regNo} / ${s.rollNo}` : s.regNo) 
          : s.rollNo;

      return `${idx + 1},"${displayId}",${s.name},${s.branch},${s.semester},${s.email},${s.phone},${s.cgpa},${s.subjectAttendedClasses ?? 0},${s.subjectTotalClasses ?? 0},${s.attendance},"${s.assignedSubjects}"`;
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...csvRows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);

    const fileNameBranch = selectedBranch === "All Branches" ? "All" : selectedBranch;
    const fileNameSem = selectedSemester === "All Semesters" ? "Semesters" : selectedSemester;
    link.setAttribute("download", `Students_${fileNameBranch}_${fileNameSem}.csv`.replace(/ /g, "_"));

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <DashboardLayout title="Student Directory" role="faculty">

      <style>{`
        .action-bar {
          display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;
          padding: 20px; background: #ffffff; border-bottom: 1px solid #e2e8f0; border-radius: 12px 12px 0 0;
        }
        .filter-select {
          padding: 10px 16px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 0.9rem; font-weight: 600;
          color: #0f172a; outline: none; cursor: pointer; background: #f8fafc;
        }
        .filter-select:focus { border-color: #059669; background: #ffffff; }
        .search-box {
          display: flex; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 16px; min-width: 280px;
        }
        .search-box input {
          border: none; background: transparent; outline: none; margin-left: 8px; font-size: 0.9rem; width: 100%; color: #0f172a;
        }
        .btn-export {
          background: #059669; color: white; border: none; padding: 10px 16px; border-radius: 8px; font-size: 0.9rem; font-weight: 600;
          display: flex; align-items: center; gap: 8px; cursor: pointer; transition: background 0.2s;
        }
        .btn-export:hover { background: #047857; }
        .table-row { transition: background 0.2s; }
        .table-row:hover { background: #f8fafc; }

        /* Modal Styles */
        .modal-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15, 23, 42, 0.6);
          display: flex; justify-content: center; align-items: center; z-index: 1000; backdrop-filter: blur(4px);
        }
        .modal-box {
          background: #ffffff; border-radius: 16px; width: 90%; max-width: 500px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); overflow: hidden; animation: slideUp 0.3s ease-out;
        }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .modal-header {
          padding: 20px 24px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;
        }
        .modal-body { padding: 24px; }
        .profile-pic-placeholder {
          width: 80px; height: 80px; background: #d1fae5; color: #059669; border-radius: 50%;
          display: flex; justify-content: center; align-items: center; margin: 0 auto 20px auto; font-size: 2rem; border: 4px solid #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); overflow: hidden;
        }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .info-item { display: flex; flex-direction: column; gap: 4px; }
        .info-label { font-size: 0.75rem; color: #64748b; font-weight: 700; text-transform: uppercase; display: flex; align-items: center; gap: 4px; }
        .info-val { font-size: 0.95rem; color: #0f172a; font-weight: 600; }
      `}</style>

      <div className="card" style={{ padding: 0, borderRadius: '12px', border: '1px solid #e2e8f0' }}>

        {/* ACTION BAR */}
        <div className="action-bar">
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', flex: 1 }}>

            {/* Branch Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} color="#64748b" />
              <select className="filter-select" value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
                {branches.map((b, idx) => <option key={idx} value={b}>{b}</option>)}
              </select>
            </div>

            {/* Semester Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select className="filter-select" value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)}>
                {semesters.map((s, idx) => <option key={idx} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Search Box */}
            <div className="search-box">
              <Search size={18} color="#94a3b8" />
              <input type="text" placeholder="Search by Name, Reg No or Roll No..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
          </div>

          {/* Export Button */}
          <button className="btn-export" onClick={exportToExcel}>
            <Download size={18} /> Export List
          </button>
        </div>

        {/* TABLE SECTION */}
        <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px', color: '#64748b', fontWeight: 'bold' }}>Loading students...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '16px 10px', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', width: '60px' }}>Sl No.</th>
                  <th style={{ padding: '16px 10px', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>ID (Reg/Roll)</th>
                  <th style={{ padding: '16px 10px', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Name</th>
                  <th style={{ padding: '16px 10px', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Branch/Sem</th>
                  <th style={{ padding: '16px 10px', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Email ID</th>
                  <th style={{ padding: '16px 10px', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', textAlign: 'center' }}>Attended / Total</th>
                  <th style={{ padding: '16px 10px', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Subject %</th>
                  <th style={{ padding: '16px 10px', textAlign: 'right', color: '#64748b', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student, idx) => (
                    <tr key={student.id} className="table-row" style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '16px 10px', fontWeight: '600', color: '#475569' }}>{idx + 1}</td>
                      
                      {/*  Smart ID Rendering Logic */}
                      <td style={{ padding: '16px 10px', color: '#0f172a' }}>
                        {student.regNo && student.regNo !== "N/A" ? (
                            <>
                                <div style={{ fontWeight: '700' }}>{student.regNo}</div>
                                {student.rollNo && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Roll: {student.rollNo}</div>}
                            </>
                        ) : (
                            <>
                                <div style={{ fontWeight: '700' }}>{student.rollNo}</div>
                                <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 'bold', marginTop: '2px' }}>(Roll No. Mapped)</div>
                            </>
                        )}
                      </td>

                      <td style={{ padding: '16px 10px', fontWeight: '600', color: '#334155' }}>
                        {student.name}
                      </td>
                      <td style={{ padding: '16px 10px', color: '#475569', fontSize: '0.9rem', fontWeight: '500' }}>
                        {student.branch} - {student.semester}
                      </td>
                      <td style={{ padding: '16px 10px', color: '#64748b', fontSize: '0.9rem' }}>{student.email}</td>
                      
                      <td style={{ padding: '16px 10px', textAlign: 'center', color: '#334155', fontWeight: '700', fontSize: '0.9rem' }}>
                        <span style={{ color: '#16a34a' }}>{student.subjectAttendedClasses ?? 0}</span> 
                        <span style={{ color: '#94a3b8', margin: '0 4px' }}>/</span> 
                        {student.subjectTotalClasses ?? 0}
                      </td>

                      <td style={{ padding: '16px 10px' }}>
                        <span style={{ background: '#dcfce7', color: '#16a34a', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700' }}>
                          {student.attendance}
                        </span>
                      </td>
                      <td style={{ padding: '16px 10px', textAlign: 'right' }}>
                        <button
                          onClick={() => setSelectedStudent(student)}
                          style={{ background: '#d1fae5', border: 'none', color: '#059669', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '700', fontSize: '0.85rem', transition: 'background 0.2s' }}
                          onMouseOver={(e) => e.currentTarget.style.background = '#a7f3d0'}
                          onMouseOut={(e) => e.currentTarget.style.background = '#d1fae5'}
                        >
                          <Eye size={16} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                      No students found matching your search or assigned classes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* STUDENT DETAILS MODAL */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>

            <div className="modal-header">
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '800' }}>Student Profile</h3>
              <button onClick={() => setSelectedStudent(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="profile-pic-placeholder">
                {selectedStudent.profilePhoto ? (
                  <img src={`http://127.0.0.1:5000${selectedStudent.profilePhoto}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <User size={40} />
                )}
              </div>

              <h2 style={{ textAlign: 'center', margin: '0 0 5px 0', color: '#0f172a', fontSize: '1.4rem', fontWeight: '800' }}>
                {selectedStudent.name}
              </h2>

              {/*  Smart ID Display in Modal */}
              <div style={{ textAlign: 'center', margin: '0 0 24px 0', color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>
                  {selectedStudent.regNo && selectedStudent.regNo !== "N/A" ? (
                      <div>
                          Reg No: <span style={{ color: '#059669' }}>{selectedStudent.regNo}</span>
                          {selectedStudent.rollNo && (
                              <span style={{ marginLeft: '10px', paddingLeft: '10px', borderLeft: '2px solid #cbd5e1' }}>
                                  Roll No: <span style={{ color: '#0284c7' }}>{selectedStudent.rollNo}</span>
                              </span>
                          )}
                      </div>
                  ) : (
                      <div>
                          Roll No (ID): <span style={{ color: '#059669' }}>{selectedStudent.rollNo}</span>
                          <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: '#ef4444', background: '#fef2f2', padding: '2px 6px', borderRadius: '4px' }}>Reg Pending</span>
                      </div>
                  )}
              </div>

              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label"><BookOpen size={14} /> Branch/Sem</span>
                  <span className="info-val">{selectedStudent.branch} - {selectedStudent.semester}</span>
                </div>
                <div className="info-item">
                  <span className="info-label"><GraduationCap size={14} /> Current CGPA</span>
                  <span className="info-val" style={{ color: '#16a34a' }}>{selectedStudent.cgpa}</span>
                </div>

                <div className="info-item">
                  <span className="info-label"><Phone size={14} /> Contact No.</span>
                  <span className="info-val">{selectedStudent.phone}</span>
                </div>
                <div className="info-item">
                  <span className="info-label"><Mail size={14} /> Email ID</span>
                  <span className="info-val" style={{ fontSize: '0.85rem', wordBreak: 'break-all' }}>{selectedStudent.email}</span>
                </div>

                <div className="info-item">
                  <span className="info-label"><BookOpen size={14} /> My Sub Attendance</span>
                  <span className="info-val" style={{ color: '#059669' }}>
                    {selectedStudent.subjectAttendedClasses ?? 0} / {selectedStudent.subjectTotalClasses ?? 0} ({selectedStudent.attendance})
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label"><Award size={14} /> Overall Attendance</span>
                  <span className="info-val" style={{ color: '#4f46e5' }}>{selectedStudent.overallAttendance}</span>
                </div>

                <div className="info-item" style={{ gridColumn: '1 / -1', borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '8px' }}>
                  <span className="info-label"><Book size={14} /> Subjects With You</span>
                  <span className="info-val" style={{ color: '#059669' }}>{selectedStudent.assignedSubjects || "N/A"}</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
};

export default FacultyStudents;
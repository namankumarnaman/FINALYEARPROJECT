import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
  Download, BookOpen, Filter, Loader2, Calendar, AlertCircle, CheckCircle
} from "lucide-react";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

const StudentSyllabus = () => {
  const { token, user } = useAuth();
  
  // Default to student's own branch and semester if available, else fallback
  const [semester, setSemester] = useState(user?.semester?.toString() || "1");
  const [branch, setBranch] = useState(user?.branch || "CSE(DS)");
  
  const [syllabusList, setSyllabusList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all syllabi from database
  useEffect(() => {
    const fetchSyllabi = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/incharge/syllabus`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSyllabusList(res.data || []);
      } catch (error) {
        console.error("Error fetching syllabi:", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchSyllabi();
  }, [token]);

  // Find the syllabus that matches the selected branch and semester
  const currentSyllabus = syllabusList.find(
    (s) => s.branch === branch && s.semester.toString() === semester
  );

  return (
    <DashboardLayout title="Course Syllabus" role="student">
      
      {/* TOP FILTERS SECTION */}
      <div className="card" style={{ marginBottom: '25px', padding: '20px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                
                {/* Semester Selection */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '10px 15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <Filter size={18} color="#0284c7" />
                    <select 
                        value={semester} 
                        onChange={(e) => setSemester(e.target.value)}
                        style={{ border: 'none', background: 'transparent', outline: 'none', color: '#0f172a', fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem' }}
                    >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                             <option key={num} value={num}>Semester {num}</option>
                        ))}
                    </select>
                </div>

                {/* Branch Selection */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '10px 15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <BookOpen size={18} color="#0284c7" />
                    <select 
                        value={branch} 
                        onChange={(e) => setBranch(e.target.value)}
                        style={{ border: 'none', background: 'transparent', outline: 'none', color: '#0f172a', fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem' }}
                    >
                        <option value="CSE(DS)">CSE (Data Science)</option>
                        <option value="CE">Civil Engineering (CE)</option>
                        <option value="ME">Mechanical Engineering (ME)</option>
                        <option value="ECE">Electronics & Comm. (ECE)</option>
                        <option value="EE">Electrical Engineering (EE)</option>
                        <option value="CECA">Civil Engg. with Comp. App. (CECA)</option>
                    </select>
                </div>
            </div>
        </div>
      </div>

      {/* SYLLABUS ACTIONS SECTION */}
      <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', minHeight: '300px' }}>
        
        {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '250px', color: '#0284c7' }}>
                <Loader2 size={40} className="animate-spin" style={{ marginBottom: '15px' }} />
                <h3 style={{ margin: 0 }}>Fetching Syllabus...</h3>
            </div>
        ) : currentSyllabus ? (
            // State when syllabus is available
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '250px', textAlign: 'center' }}>
                <div style={{ background: '#dcfce7', padding: '20px', borderRadius: '50%', marginBottom: '15px' }}>
                    <CheckCircle size={50} color="#16a34a" />
                </div>
                <h3 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '1.5rem' }}>
                    Official Syllabus: {branch} (Sem {semester})
                </h3>
                <p style={{ margin: '0 0 25px 0', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}>
                    <Calendar size={16} /> Uploaded on: {new Date(currentSyllabus.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    
                    {/* Download Button */}
                    <a 
                        href={currentSyllabus.fileUrl}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ background: '#16a34a', color: 'white', textDecoration: 'none', padding: '14px 28px', borderRadius: '8px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.05rem', transition: '0.2s', boxShadow: '0 4px 6px -1px rgba(22, 163, 74, 0.2)' }}
                    >
                        <Download size={22} /> Download PDF
                    </a>
                </div>
            </div>
        ) : (
            // State when no syllabus is found
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '250px', textAlign: 'center' }}>
                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '50%', marginBottom: '15px' }}>
                    <AlertCircle size={50} color="#94a3b8" />
                </div>
                <h3 style={{ margin: '0 0 10px 0', color: '#334155' }}>Syllabus Not Found</h3>
                <p style={{ margin: 0, color: '#64748b', maxWidth: '400px' }}>
                    The syllabus for <strong>{branch} - Semester {semester}</strong> has not been uploaded by the Academic Incharge yet. Please try selecting a different branch or semester.
                </p>
            </div>
        )}
      </div>

    </DashboardLayout>
  );
};

export default StudentSyllabus;
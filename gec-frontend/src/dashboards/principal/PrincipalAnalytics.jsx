import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    TrendingUp, XCircle, UserCheck, Home, Library 
} from "lucide-react";

const PrincipalAnalytics = () => {
    const { token } = useAuth();
    
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

    useEffect(() => {
        const fetchAllAnalytics = async () => {
            setLoading(true);
            try {
                const headers = { Authorization: `Bearer ${token}` };

                // Fetching all data concurrently from backend
                const [studentRes, staffRes, libraryRes, hostelStatsRes] = await Promise.allSettled([
                    axios.get(`${API_URL}/student/approved`, { headers }),
                    axios.get(`${API_URL}/staff/all`, { headers }), 
                    axios.get(`${API_URL}/library/dashboard-stats`, { headers }),
                    axios.get(`${API_URL}/hostel/stats`, { headers }) 
                ]);

                // --- 1. PROCESS STUDENT DATA ---
                const students = studentRes.status === 'fulfilled' 
                    ? (studentRes.value.data.data || studentRes.value.data || []) 
                    : [];

                let totalBoys = 0;
                let totalGirls = 0;
                
                const branchData = {
                    "CSE(DS)": { total: 0, boys: 0, girls: 0, color: "#0284c7" },
                    "Civil": { total: 0, boys: 0, girls: 0, color: "#16a34a" },
                    "EE": { total: 0, boys: 0, girls: 0, color: "#0d9488" },
                    "ECE": { total: 0, boys: 0, girls: 0, color: "#db2777" },
                    "CECA": { total: 0, boys: 0, girls: 0, color: "#8b5cf6" },
                    "ME": { total: 0, boys: 0, girls: 0, color: "#ea580c" }
                };

                students.forEach(student => {
                    let branch = student.branch; 
                    if (branch && (branch.toUpperCase() === 'CE' || branch.toUpperCase() === 'CECA')) {
                        branch = 'CECA';
                    }

                    const gender = student.gender ? student.gender.toLowerCase() : 'male'; 

                    if (branchData[branch]) {
                        branchData[branch].total++;
                        
                        if (gender === 'female' || gender === 'girl') {
                            branchData[branch].girls++;
                            totalGirls++;
                        } else {
                            branchData[branch].boys++;
                            totalBoys++;
                        }
                    }
                });

                const processedBranches = Object.keys(branchData).map(key => ({
                    name: key,
                    ...branchData[key]
                }));

                // --- 2. PROCESS STAFF DATA ---
                const staffArray = staffRes.status === 'fulfilled' 
                    ? (Array.isArray(staffRes.value.data) ? staffRes.value.data : []) 
                    : [];

                let hods = 0, facultyCount = 0, tas = 0;
                
                staffArray.forEach(s => {
                    const primaryRole = s.role || "";
                    const additionalRoles = s.additionalRoles || [];

                    if (primaryRole === 'hod' || additionalRoles.includes('hod')) {
                        hods++;
                    } 
                    else if (primaryRole === 'technical_assistant' || additionalRoles.includes('technical_assistant')) {
                        tas++;
                    } 
                    else if (['faculty', 'academic_incharge'].includes(primaryRole) || additionalRoles.includes('faculty')) {
                        facultyCount++;
                    }
                });

                // --- 3. PROCESS LIBRARY DATA ---
                let libTotal = 0;
                let libIssued = 0;

                if (libraryRes.status === 'fulfilled' && libraryRes.value.data) {
                    libTotal = libraryRes.value.data.totalBooks || 0;
                    libIssued = libraryRes.value.data.issuedBooks || 0;
                }

                // --- 4. PROCESS HOSTEL DATA (LIVE & DYNAMIC) ---
                let totalHostelCapacity = 0;
                let totalHostelOccupied = 0;
                let boysHostelLive = 0;
                let girlsHostelLive = 0;

                if (hostelStatsRes.status === 'fulfilled' && hostelStatsRes.value.data) {
                    const hData = hostelStatsRes.value.data;
                    
                    const boysTotal = hData.boys?.totalCapacity || 0;
                    const boysOcc = hData.boys?.occupied || 0;
                    
                    const girlsTotal = hData.girls?.totalCapacity || 0;
                    const girlsOcc = hData.girls?.occupied || 0;

                    totalHostelCapacity = boysTotal + girlsTotal;
                    totalHostelOccupied = boysOcc + girlsOcc;
                    
                    boysHostelLive = boysOcc;
                    girlsHostelLive = girlsOcc;
                }

                // Set final state
                setStats({
                    students: {
                        total: students.length,
                        totalSeats: 1584,
                        totalBoys,
                        totalGirls,
                        branchDistribution: processedBranches
                    },
                    staff: {
                        total: staffArray.length,
                        hods,
                        facultyCount,
                        tas
                    },
                    hostel: {
                        occupied: totalHostelOccupied,
                        totalCapacity: totalHostelCapacity, 
                        boysHostel: boysHostelLive,
                        girlsHostel: girlsHostelLive
                    },
                    library: {
                        totalBooks: libTotal,
                        issuedBooks: libIssued,
                        availableBooks: libTotal - libIssued 
                    }
                });

            } catch (err) {
                console.error("Analytics Error:", err);
                setError("Failed to process dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchAllAnalytics();
    }, [token, API_URL]);

    const calculatePercentage = (value, total) => {
        if (total === 0) return 0;
        return Math.round((value / total) * 100);
    };

    return (
        <DashboardLayout title="Principal Analytics" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                
                {error && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '15px', borderRadius: '8px', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' }}>
                        <XCircle size={20} /> {error}
                    </div>
                )}

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#64748b' }}>Fetching live database records...</div>
                ) : stats ? (
                    <>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
                            
                            {/* LEFT COLUMN: STUDENT DATA */}
                            <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                <h4 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <TrendingUp size={20} color="#0284c7" /> Database Enrollment & Demographics
                                </h4>

                                <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Total Students</p>
                                        <h3 style={{ margin: '5px 0 0 0', fontSize: '1.6rem', color: '#0f172a' }}>{stats.students.total}</h3>
                                    </div>
                                    <div style={{ width: '1px', background: '#cbd5e1' }}></div>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Boys</p>
                                        <h3 style={{ margin: '5px 0 0 0', fontSize: '1.6rem', color: '#3b82f6' }}>{stats.students.totalBoys}</h3>
                                    </div>
                                    <div style={{ width: '1px', background: '#cbd5e1' }}></div>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Girls</p>
                                        <h3 style={{ margin: '5px 0 0 0', fontSize: '1.6rem', color: '#ec4899' }}>{stats.students.totalGirls}</h3>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    {stats.students.branchDistribution.map((branch, idx) => {
                                        const percent = calculatePercentage(branch.total, 264); 
                                        return (
                                            <div key={idx}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.95rem', fontWeight: '700', color: '#334155' }}>
                                                    <span>{branch.name}</span>
                                                    <span>{branch.total} / 264 ({percent}%)</span>
                                                </div>
                                                <div style={{ width: '100%', background: '#f1f5f9', borderRadius: '10px', height: '8px', overflow: 'hidden', marginBottom: '8px' }}>
                                                    <div style={{ width: `${percent}%`, background: branch.color, height: '100%', borderRadius: '10px' }}></div>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>
                                                    <span style={{ color: '#3b82f6' }}>Boys: {branch.boys}</span>
                                                    <span style={{ color: '#ec4899' }}>Girls: {branch.girls}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* RIGHT COLUMN: STAFF, HOSTEL, LIBRARY */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                
                                {/* STAFF ANALYTICS */}
                                <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                    <h4 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <UserCheck size={20} color="#16a34a" /> Staff & Faculty Database
                                    </h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
                                        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '700' }}>HODs</span>
                                            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.8rem', color: '#0f172a' }}>{stats.staff.hods}</h3>
                                        </div>
                                        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '700' }}>Faculty</span>
                                            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.8rem', color: '#0f172a' }}>{stats.staff.facultyCount}</h3>
                                        </div>
                                        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '700' }}>TAs</span>
                                            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.8rem', color: '#0f172a' }}>{stats.staff.tas}</h3>
                                        </div>
                                    </div>
                                </div>

                                {/* LIVE HOSTEL ANALYTICS */}
                                <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                    <h4 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Home size={20} color="#d97706" /> Hostel Occupancy (Live)
                                    </h4>
                                    <div style={{ marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.95rem', fontWeight: '600', color: '#334155' }}>
                                            <span>Overall Occupancy</span>
                                            <span>{stats.hostel.occupied} / {stats.hostel.totalCapacity} Beds</span>
                                        </div>
                                        <div style={{ width: '100%', background: '#fef3c7', borderRadius: '10px', height: '12px', overflow: 'hidden' }}>
                                            <div style={{ width: `${calculatePercentage(stats.hostel.occupied, stats.hostel.totalCapacity)}%`, background: '#d97706', height: '100%', borderRadius: '10px' }}></div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '15px' }}>
                                        <div style={{ flex: 1, padding: '15px', background: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
                                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Boys Hostel</p>
                                            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.5rem', color: '#1e293b' }}>{stats.hostel.boysHostel}</h3>
                                        </div>
                                        <div style={{ flex: 1, padding: '15px', background: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid #ec4899' }}>
                                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Girls Hostel</p>
                                            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.5rem', color: '#1e293b' }}>{stats.hostel.girlsHostel}</h3>
                                        </div>
                                    </div>
                                </div>

                                {/* LIBRARY ANALYTICS */}
                                <div style={{ background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                    <h4 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Library size={20} color="#7c3aed" /> Central Library Stats
                                    </h4>
                                    <div style={{ marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.95rem', fontWeight: '600', color: '#334155' }}>
                                            <span>Books Issued Currently</span>
                                            <span>{stats.library.issuedBooks} Issued</span>
                                        </div>
                                        <div style={{ width: '100%', background: '#f3e8ff', borderRadius: '10px', height: '12px', overflow: 'hidden' }}>
                                            <div style={{ width: `${calculatePercentage(stats.library.issuedBooks, stats.library.totalBooks)}%`, background: '#7c3aed', height: '100%', borderRadius: '10px' }}></div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                        <div>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Available Books</span>
                                            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.4rem', color: '#0f172a' }}>{stats.library.availableBooks}</h3>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Issued Books</span>
                                            <h3 style={{ margin: '5px 0 0 0', fontSize: '1.4rem', color: '#0f172a' }}>{stats.library.issuedBooks}</h3>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </>
                ) : null}

            </div>
        </DashboardLayout>
    );
};

export default PrincipalAnalytics;
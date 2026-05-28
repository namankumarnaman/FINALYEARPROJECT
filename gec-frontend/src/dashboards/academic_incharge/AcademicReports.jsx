import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    Users, TrendingUp, AlertCircle, Loader2, BarChart2, BookOpen, Award, Layers
} from "lucide-react";

// 1. Inhe component ke bahar nikal diya gaya hai taaki har render par yeh recreate na hon
const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";
const TARGET_BRANCHES = ["CSE(DS)", "EE", "CE", "CECA", "ECE", "ME"];

const AcademicReports = () => {
    const { token } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // --- DATA STATES ---
    const [totalRegistered, setTotalRegistered] = useState(0); 
    const [displayData, setDisplayData] = useState({ 
        total: 0, 
        boys: 0, 
        girls: 0, 
        branchDistribution: [] 
    });

    // Fetch Live Data
    const fetchRawData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch Approved Students from Database
            const studentRes = await axios.get(`${API_URL}/student/approved`, { headers });
            const students = studentRes.data?.data || studentRes.data || [];
            
            setTotalRegistered(students.length);

            let totalBoys = 0;
            let totalGirls = 0;
            
            // Initialize target branches with 0 counts
            const branchMap = {};
            TARGET_BRANCHES.forEach(b => {
                branchMap[b] = { name: b, total: 0, boys: 0, girls: 0 };
            });

            // Calculate counts dynamically from database
            students.forEach(student => {
                const branch = student.branch; 
                const gender = student.gender ? student.gender.toLowerCase() : 'male'; 

                // Check if the student's branch is in our target list
                if (branchMap[branch]) {
                    branchMap[branch].total++;
                    if (gender === 'female' || gender === 'girl') {
                        branchMap[branch].girls++;
                        totalGirls++;
                    } else {
                        branchMap[branch].boys++;
                        totalBoys++;
                    }
                }
            });

            // Dynamic Color Assignment for Branches
            const colorPalette = ["#0284c7", "#16a34a", "#0d9488", "#db2777", "#ea580c", "#8b5cf6"];
            
            const processedBranches = Object.values(branchMap).map((dept, index) => ({
                ...dept,
                color: colorPalette[index % colorPalette.length]
            }));

            setDisplayData({
                total: students.length, // Total in entire DB
                boys: totalBoys, // Total boys in target branches
                girls: totalGirls, // Total girls in target branches
                branchDistribution: processedBranches
            });

        } catch (err) {
            console.error("Failed to fetch data", err);
            setError("Failed to load academic reports. Ensure backend API is running properly.");
        } finally {
            setLoading(false);
        }
    // 2. API_URL ab bahar hai, toh use dependency mein rakhne ki zaroorat nahi
    }, [token]); 

    useEffect(() => {
        if (token) fetchRawData();
    }, [token, fetchRawData]);

    const calculatePercentage = (value, total) => {
        if (total === 0) return 0;
        return ((value / total) * 100).toFixed(1);
    };

    return (
        <DashboardLayout title="Academic Reports & Analytics" role="academic_incharge">
            
            {error && (
                <div style={{ padding: '12px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                    <AlertCircle size={20}/> {error}
                </div>
            )}

            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                {/* HEADER (No Filters) */}
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <BarChart2 size={24} color="#0284c7" />
                            Live Student Demographics
                        </h4>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                            Monitor real-time enrollment statistics across primary departments.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '80px', color: '#0284c7', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                        <Loader2 className="animate-spin" size={40} />
                        <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Crunching Live Database...</span>
                    </div>
                ) : (
                    <div style={{ padding: '25px' }}>
                        
                        {/* 1. GLOBAL DATABASE STATS */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #0284c7 0%, #0f766e 100%)', borderRadius: '12px', color: 'white', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)', position: 'relative', overflow: 'hidden' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                                    <BookOpen size={24} opacity={0.9} />
                                    <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px', opacity: 0.9 }}>Total Registered Students</p>
                                </div>
                                <h3 style={{ margin: '10px 0 0 0', fontSize: '2.8rem', fontWeight: '900' }}>{totalRegistered}</h3>
                                <p style={{ margin: '5px 0 0 0', fontSize: '0.85rem', opacity: 0.8, fontWeight: '500' }}>Approved students across the college</p>
                                <Users size={100} style={{ position: 'absolute', right: '-10px', bottom: '-20px', opacity: 0.15 }} />
                            </div>

                            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #16a34a 0%, #059669 100%)', borderRadius: '12px', color: 'white', boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)', position: 'relative', overflow: 'hidden' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                                    <Award size={24} opacity={0.9} />
                                    <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px', opacity: 0.9 }}>Target Departments</p>
                                </div>
                                <h3 style={{ margin: '10px 0 0 0', fontSize: '2.8rem', fontWeight: '900' }}>{TARGET_BRANCHES.length}</h3>
                                <p style={{ margin: '5px 0 0 0', fontSize: '0.85rem', opacity: 0.8, fontWeight: '500' }}>Active branches in analysis</p>
                                <Layers size={100} style={{ position: 'absolute', right: '-10px', bottom: '-20px', opacity: 0.15 }} />
                            </div>
                        </div>

                        {/* 2. OVERALL GENDER DISTRIBUTION */}
                        <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                            <div style={{ flex: 1, textAlign: 'center', minWidth: '120px' }}>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase' }}>Total Boys</p>
                                <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#3b82f6', fontWeight: '900' }}>{displayData.boys}</h3>
                            </div>
                            <div style={{ width: '1px', background: '#cbd5e1' }}></div>
                            <div style={{ flex: 1, textAlign: 'center', minWidth: '120px' }}>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase' }}>Total Girls</p>
                                <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#ec4899', fontWeight: '900' }}>{displayData.girls}</h3>
                            </div>
                        </div>

                        {/* 3. BRANCH WISE DISTRIBUTION (Cards) */}
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Layers size={20} color="#0284c7" /> Branch-wise Distribution
                        </h4>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                            {displayData.branchDistribution.map((branch, idx) => {
                                const totalInAnalyzed = displayData.boys + displayData.girls;
                                const percent = calculatePercentage(branch.total, totalInAnalyzed); 
                                return (
                                    <div key={idx} style={{ padding: '20px', border: '1px solid #e2e8f0', borderRadius: '12px', background: 'white', boxShadow: '0 2px 5px rgba(0,0,0,0.02)', transition: 'transform 0.2s', cursor: 'default' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-3px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '12px', height: '12px', background: branch.color, borderRadius: '3px' }}></div>
                                                {branch.name}
                                            </span>
                                            <span>{branch.total} <span style={{color: '#94a3b8', fontSize:'0.85rem', fontWeight: '600'}}>({percent}%)</span></span>
                                        </div>
                                        <div style={{ width: '100%', background: '#f1f5f9', borderRadius: '10px', height: '10px', overflow: 'hidden', marginBottom: '15px' }}>
                                            <div style={{ width: `${percent}%`, background: branch.color, height: '100%', borderRadius: '10px', transition: 'width 0.5s ease-in-out' }}></div>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#64748b', fontWeight: '700', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                                            <span style={{ color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '6px' }}><TrendingUp size={16}/> Boys: {branch.boys}</span>
                                            <span style={{ color: '#ec4899', display: 'flex', alignItems: 'center', gap: '6px' }}><TrendingUp size={16}/> Girls: {branch.girls}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                    </div>
                )}
            </div>

        </DashboardLayout>
    );
};

export default AcademicReports;
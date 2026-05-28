import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
// FIX: Added 'User' to the import list below
import { MessageSquare, Check, Clock, AlertCircle, Loader2, BookOpen, Send, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const FacultyQueries = () => {
    const { token } = useAuth();
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [replies, setReplies] = useState({});
    
    // Tab state: 'Pending' or 'Resolved'
    const [activeTab, setActiveTab] = useState("Pending");

    const fetchQueries = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/query/faculty-queries", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setQueries(res.data);
            setError("");
        } catch (err) {
            setError("Failed to load queries. Please try again later.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchQueries();
    }, [token, fetchQueries]);

    const handleInputChange = (id, value) => {
        setReplies(prev => ({ ...prev, [id]: value }));
    };

    const handleResolve = async (id) => {
        const replyText = replies[id];
        if (!replyText || !replyText.trim()) return alert("Please type a reply first.");

        try {
            await axios.put(`http://127.0.0.1:5000/api/query/resolve/${id}`, 
                { reply: replyText },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Reply sent successfully!");
            // Clear input box and refresh
            setReplies(prev => ({ ...prev, [id]: "" }));
            fetchQueries(); 
        } catch (err) {
            alert("Failed to send reply.");
        }
    };

    const getTimeAgo = (dateString) => {
        const diffMs = new Date() - new Date(dateString);
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffHrs < 1) return "Just now";
        if (diffHrs < 24) return `${diffHrs} hrs ago`;
        return new Date(dateString).toLocaleDateString();
    };

    const filteredQueries = queries.filter(q => q.status === activeTab);

    return (
        <DashboardLayout title="Student Doubts & Queries" role="faculty">
            
            {/* TABS */}
            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                <button 
                    onClick={() => setActiveTab('Pending')}
                    style={{ background: activeTab === 'Pending' ? '#ea580c' : 'transparent', color: activeTab === 'Pending' ? 'white' : '#64748b', padding: '8px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }}
                >
                    Pending Doubts
                </button>
                <button 
                    onClick={() => setActiveTab('Resolved')}
                    style={{ background: activeTab === 'Resolved' ? '#16a34a' : 'transparent', color: activeTab === 'Resolved' ? 'white' : '#64748b', padding: '8px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }}
                >
                    Resolved (Replied)
                </button>
            </div>

            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            <Loader2 className="animate-spin" style={{ margin: '0 auto 10px' }} />
                            <p>Fetching student doubts...</p>
                        </div>
                    ) : error ? (
                        <div style={{ padding: '20px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '10px', background: '#fef2f2', borderRadius: '8px' }}>
                            <AlertCircle size={20} /> {error}
                        </div>
                    ) : filteredQueries.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', border: '1px dashed #cbd5e1', borderRadius: '10px', background: '#f8fafc' }}>
                            <Check size={40} color="#10b981" style={{ margin: '0 auto 10px', opacity: 0.5 }} />
                            <p style={{ color: '#64748b', fontWeight: '600' }}>
                                {activeTab === 'Pending' ? "Great! No pending doubts right now." : "You haven't resolved any doubts yet."}
                            </p>
                        </div>
                    ) : (
                        filteredQueries.map((query) => (
                            <div key={query._id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px', background: activeTab === 'Pending' ? '#fffbeb' : '#f0fdf4', borderLeft: activeTab === 'Pending' ? '5px solid #ea580c' : '5px solid #16a34a' }}>
                                
                                {/* Header: Student Info & Time */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ background: activeTab === 'Pending' ? '#ea580c' : '#16a34a', color: 'white', padding: '10px', borderRadius: '50%' }}>
                                            <MessageSquare size={18} />
                                        </div>
                                        <div>
                                            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#1e293b' }}>{query.title}</h3>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <User size={14} /> {query.student?.name} ({query.student?.branch})
                                            </span>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontWeight: 'bold' }}>
                                        <Clock size={14}/> {getTimeAgo(query.createdAt)}
                                    </span>
                                </div>

                                {/* Body: Subject & The Actual Doubt */}
                                <div style={{ paddingLeft: '45px', marginBottom: '15px' }}>
                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'white', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold', color: '#334155', marginBottom: '10px' }}>
                                        <BookOpen size={14} color="#0284c7" /> Subject: {query.subject}
                                    </div>
                                    <p style={{ color: '#334155', fontSize: '0.95rem', margin: '0', lineHeight: '1.6', background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                        <strong>Doubt:</strong> {query.message}
                                    </p>
                                </div>

                                {/* Footer: Reply Box OR Resolved Reply */}
                                <div style={{ paddingLeft: '45px' }}>
                                    {activeTab === 'Pending' ? (
                                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                            <input 
                                                type="text" 
                                                placeholder="Type your explanation/reply here..." 
                                                value={replies[query._id] || ""}
                                                onChange={(e) => handleInputChange(query._id, e.target.value)}
                                                style={{ flex: '1', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', minWidth: '200px' }} 
                                            />
                                            <button 
                                                onClick={() => handleResolve(query._id)}
                                                style={{ background: '#0284c7', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                                            >
                                                <Send size={16}/> Send Reply
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ background: '#e0f2fe', borderLeft: '3px solid #0284c7', padding: '12px', borderRadius: '6px', marginTop: '10px' }}>
                                            <strong style={{ color: '#0284c7', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Your Reply:</strong>
                                            <span style={{ color: '#0f172a', fontSize: '0.95rem' }}>{query.reply}</span>
                                        </div>
                                    )}
                                </div>

                            </div>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default FacultyQueries;
import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { ShieldAlert, Send, Inbox, SendToBack, MessageSquare, X } from "lucide-react";

const HodGrievance = () => {
    const { token, user } = useAuth();

    const [activeTab, setActiveTab] = useState('incoming');

    const [incomingList, setIncomingList] = useState([]);
    const [outgoingList, setOutgoingList] = useState([]);
    const [loading, setLoading] = useState(true);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("Administrative");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [selectedGrievance, setSelectedGrievance] = useState(null);
    const [resolveStatus, setResolveStatus] = useState("In Progress");
    const [replyText, setReplyText] = useState("");

    const hodDept = user?.department === 'CECA' ? 'CECA' : user?.department || 'CE';

    const fetchGrievances = async () => {
        setLoading(true);
        try {
            
            const inRes = await axios.get(`http://127.0.0.1:5000/api/grievance/incoming/${encodeURIComponent(hodDept)}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIncomingList(inRes.data);

            const outRes = await axios.get(`http://127.0.0.1:5000/api/grievance/outgoing`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOutgoingList(outRes.data);
        } catch (err) {
            console.error("Failed to load grievances:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchGrievances();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, hodDept]);

    const handleRaiseToPrincipal = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await axios.post("http://127.0.0.1:5000/api/grievance/create", {
                title, description, category,
                receiverRole: 'principal',
                senderName: user?.name,
                senderRole: 'hod',
                senderDepartment: hodDept
            }, { headers: { Authorization: `Bearer ${token}` } });

            alert("Grievance raised to Principal successfully.");
            setTitle(""); setDescription("");
            fetchGrievances();
            setActiveTab('outgoing');
        } catch (err) {
            alert("Failed to raise grievance.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStatusUpdate = async () => {
        try {
            await axios.put(`http://127.0.0.1:5000/api/grievance/resolve/${selectedGrievance._id}`, {
                status: resolveStatus,
                resolutionRemark: "Status updated by HOD"
            }, { headers: { Authorization: `Bearer ${token}` } });

            alert(`Grievance marked as ${resolveStatus}.`);

            setSelectedGrievance(prev => ({ ...prev, status: resolveStatus }));
            fetchGrievances();
        } catch (err) {
            alert("Failed to update status.");
        }
    };

    const handleReplySubmit = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await axios.post(`http://127.0.0.1:5000/api/grievance/reply/${selectedGrievance._id}`, {
                text: replyText,
                sender: `HOD ${hodDept}`
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setSelectedGrievance(res.data);
            setReplyText("");
            fetchGrievances();
        } catch (err) {
            alert("Failed to send reply.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusBadge = (status) => {
        if (status === 'Resolved') return <span style={{ background: '#ecfdf5', color: '#059669', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Resolved</span>;
        if (status === 'Rejected') return <span style={{ background: '#fef2f2', color: '#dc2626', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Rejected</span>;
        if (status === 'In Progress') return <span style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>In Progress</span>;
        return <span style={{ background: '#fffbeb', color: '#d97706', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Pending</span>;
    };

    return (
        <DashboardLayout title="Grievance Redressal Cell" role="hod">

            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                <button
                    onClick={() => setActiveTab('incoming')}
                    style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: activeTab === 'incoming' ? 'var(--primary)' : '#64748b', borderBottom: activeTab === 'incoming' ? '3px solid var(--primary)' : '3px solid transparent', paddingBottom: '5px' }}
                >
                    <Inbox size={18} /> Department Helpdesk (Incoming)
                </button>
                <button
                    onClick={() => setActiveTab('outgoing')}
                    style={{ background: 'none', border: 'none', fontSize: '1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: activeTab === 'outgoing' ? 'var(--primary)' : '#64748b', borderBottom: activeTab === 'outgoing' ? '3px solid var(--primary)' : '3px solid transparent', paddingBottom: '5px' }}
                >
                    <SendToBack size={18} /> Escalate to Principal (Outgoing)
                </button>
            </div>

            {activeTab === 'incoming' && (
                <div className="card">
                    <div className="card-header"><h4 style={{ margin: 0 }}>Issues Reported by Department Students/Staff</h4></div>
                    <div style={{ overflowX: 'auto', padding: '10px' }}>
                        {loading ? <p style={{ textAlign: 'center', color: '#94a3b8' }}>Loading issues...</p> :
                            incomingList.length === 0 ? <p style={{ textAlign: 'center', color: '#94a3b8', padding: '30px' }}>Hooray! No pending grievances in your department.</p> : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f8fafc', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>
                                            <th style={{ padding: '15px' }}>Date</th>
                                            <th style={{ padding: '15px' }}>Sender</th>
                                            <th style={{ padding: '15px' }}>Subject</th>
                                            <th style={{ padding: '15px' }}>Status</th>
                                            <th style={{ padding: '15px', textAlign: 'right' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {incomingList.map(item => (
                                            <tr key={item._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '15px', color: '#64748b' }}>{new Date(item.createdAt).toLocaleDateString()}</td>
                                                <td style={{ padding: '15px' }}>
                                                    <div style={{ fontWeight: 'bold', color: 'var(--text-dark)' }}>{item.senderName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'capitalize' }}>{item.senderRegNo}</div>
                                                </td>
                                                <td style={{ padding: '15px' }}>
                                                    <div style={{ fontWeight: '600', color: 'var(--primary)' }}>{item.title}</div>
                                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.category}</div>
                                                </td>
                                                <td style={{ padding: '15px' }}>{getStatusBadge(item.status)}</td>
                                                <td style={{ padding: '15px', textAlign: 'right' }}>
                                                    <button onClick={() => { setSelectedGrievance(item); setResolveStatus(item.status === 'Pending' ? 'In Progress' : item.status); }} style={{ background: 'var(--primary-light)', border: '1px solid #bae6fd', color: 'var(--primary)', padding: '6px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                                        Review & Reply
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                    </div>
                </div>
            )}

            {activeTab === 'outgoing' && (
                <div className="dashboard-grid">
                    <div className="left-col" style={{ flex: 1 }}>
                        <div className="card" style={{ borderTop: '4px solid var(--accent)' }}>
                            <div className="card-header"><h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><ShieldAlert size={20} color="var(--accent)" /> Escalate to Principal</h4></div>
                            <form onSubmit={handleRaiseToPrincipal} style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '15px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Issue Subject</label>
                                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="standard-input" placeholder="E.g., Require new lab equipment" required style={{ width: '100%', padding: '10px' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Category</label>
                                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="standard-input" style={{ width: '100%', padding: '10px' }}>
                                        <option>Administrative</option>
                                        <option>Infrastructure</option>
                                        <option>Academic Discrepancy</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Description</label>
                                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="standard-input" rows="5" placeholder="Detail the issue..." required style={{ width: '100%', padding: '10px', resize: 'vertical' }}></textarea>
                                </div>
                                <button type="submit" disabled={isSubmitting} style={{ background: 'var(--accent)', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                    <Send size={18} /> {isSubmitting ? "Sending..." : "Submit to Principal"}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="right-col" style={{ flex: 1.2 }}>
                        <div className="card">
                            <div className="card-header"><h4 style={{ margin: 0 }}>Status of Escalated Issues</h4></div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '15px', maxHeight: '500px', overflowY: 'auto' }}>
                                {loading ? <p>Loading...</p> : outgoingList.length === 0 ? <p style={{ color: '#94a3b8' }}>No issues raised to principal yet.</p> :
                                    outgoingList.map(item => (
                                        <div key={item._id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '15px', borderLeft: '4px solid var(--accent)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                <strong style={{ color: 'var(--text-dark)' }}>{item.title}</strong>
                                                {getStatusBadge(item.status)}
                                            </div>
                                            <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: '#475569' }}>{item.description}</p>

                                            {item.replies && item.replies.length > 0 && (
                                                <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {item.replies.map((reply, idx) => (
                                                        <div key={idx} style={{ background: '#f8fafc', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', borderLeft: `3px solid ${reply.sender === 'Principal' ? '#10b981' : '#cbd5e1'}` }}>
                                                            <strong style={{ color: reply.sender === 'Principal' ? '#10b981' : '#64748b' }}>{reply.sender}'s Response:</strong> {reply.text}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {item.resolutionRemark && (!item.replies || item.replies.length === 0) && (
                                                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '6px', fontSize: '0.8rem', borderLeft: '2px solid #10b981' }}>
                                                    <strong style={{ color: '#10b981' }}>Principal's Final Remark:</strong> {item.resolutionRemark}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {selectedGrievance && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#f8fafc', width: '90%', maxWidth: '700px', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>

                        <div style={{ background: 'white', padding: '20px 25px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <MessageSquare size={20} color="var(--primary)" /> Manage Ticket
                            </h3>
                            <button onClick={() => setSelectedGrievance(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={24} /></button>
                        </div>

                        <div style={{ padding: '25px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>

                            <div style={{ background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px', marginBottom: '10px' }}>
                                    <div>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem' }}><strong style={{ color: '#64748b' }}>From:</strong> {selectedGrievance.senderName} ({selectedGrievance.senderRole})</p>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem' }}><strong style={{ color: '#64748b' }}>Category:</strong> {selectedGrievance.category}</p>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '5px' }}>{new Date(selectedGrievance.createdAt).toLocaleString()}</span>
                                        {getStatusBadge(selectedGrievance.status)}
                                    </div>
                                </div>
                                <h4 style={{ margin: '0 0 5px 0', color: '#0f172a' }}>{selectedGrievance.title}</h4>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', whiteSpace: 'pre-wrap' }}>{selectedGrievance.description}</p>
                            </div>

                            {/* Replies Section */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {selectedGrievance.replies && selectedGrievance.replies.length > 0 ? selectedGrievance.replies.map((reply, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: reply.sender === `HOD ${hodDept}` ? 'flex-end' : 'flex-start' }}>
                                        <div style={{ background: reply.sender === `HOD ${hodDept}` ? '#f0f9ff' : 'white', border: `1px solid ${reply.sender === `HOD ${hodDept}` ? '#bae6fd' : '#e2e8f0'}`, padding: '12px', borderRadius: '8px', maxWidth: '85%' }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: reply.sender === `HOD ${hodDept}` ? '#0284c7' : '#64748b', marginBottom: '5px' }}>
                                                {reply.sender === `HOD ${hodDept}` ? 'You (HOD)' : reply.sender}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: '#334155' }}>{reply.text}</div>
                                        </div>
                                    </div>
                                )) : (
                                    <p style={{ textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>No replies yet.</p>
                                )}
                            </div>
                        </div>

                        {/* Reply Input Area */}
                        <div style={{ background: 'white', padding: '20px 25px', borderTop: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                                <select value={resolveStatus} onChange={(e) => setResolveStatus(e.target.value)} style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none', fontSize: '0.85rem', flex: 1, maxWidth: '200px' }}>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Resolved">Resolved (Close Ticket)</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                                <button onClick={handleStatusUpdate} style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0 15px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}>
                                    Update Status
                                </button>
                            </div>

                            <form onSubmit={handleReplySubmit} style={{ display: 'flex', gap: '10px' }}>
                                <input
                                    type="text"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Type your reply to the sender..."
                                    style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                                />
                                <button type="submit" disabled={isSubmitting || !replyText.trim()} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '0 20px', borderRadius: '8px', fontWeight: 'bold', cursor: (isSubmitting || !replyText.trim()) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Send size={18} /> Send
                                </button>
                            </form>
                        </div>

                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default HodGrievance;
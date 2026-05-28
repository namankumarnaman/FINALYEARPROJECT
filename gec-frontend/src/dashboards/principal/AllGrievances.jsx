import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import {
    MessageSquare, Search, Filter, Eye, X, CheckCircle,
    Clock, AlertTriangle, ShieldAlert, Send, User, Calendar, Tag,
} from "lucide-react";

const AllGrievances = () => {
    const { token } = useAuth();

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [filterRole, setFilterRole] = useState("All");

    // Modal & Reply States
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");

    const fetchGrievances = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/grievance/principal/all", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTickets(res.data);
            setError("");
        } catch (err) {
            setError("Failed to load grievances.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchGrievances();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const handleReplySubmit = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        setSubmitting(true);
        try {
            const res = await axios.post(`http://127.0.0.1:5000/api/grievance/reply/${selectedTicket._id}`, {
                text: replyText,
                sender: "Principal"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const updatedTicket = res.data;
            setSelectedTicket(updatedTicket);

            // Update UI
            setTickets(tickets.map(t => t._id === updatedTicket._id ? updatedTicket : t));

            setReplyText("");
            setSuccessMsg("Reply sent successfully!");
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch (err) {
            setError("Failed to send reply.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusChange = async (newStatus) => {
        setSubmitting(true);
        try {
            const res = await axios.put(`http://127.0.0.1:5000/api/grievance/resolve/${selectedTicket._id}`, {
                status: newStatus,
                resolutionRemark: "Status updated by Principal"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const updatedTicket = res.data.updatedGrievance;
            setSelectedTicket(updatedTicket);

            setTickets(tickets.map(t => t._id === updatedTicket._id ? updatedTicket : t));

            setSuccessMsg(`Ticket marked as ${newStatus}`);
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch (err) {
            setError("Failed to update status.");
        } finally {
            setSubmitting(false);
        }
    };

    const filteredTickets = tickets.filter(ticket => {
        const matchSearch = ticket.senderName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.title.toLowerCase().includes(searchTerm.toLowerCase());

        const displayStatus = ticket.status === 'Pending' ? 'Open' : ticket.status;
        const matchStatus = filterStatus === "All" || displayStatus === filterStatus;
        const matchRole = filterRole === "All" || ticket.senderRole?.toLowerCase() === filterRole.toLowerCase();

        return matchSearch && matchStatus && matchRole;
    });

    const openCount = tickets.filter(t => t.status === "Pending" || t.status === "Open").length;
    const progressCount = tickets.filter(t => t.status === "In Progress").length;
    const resolvedCount = tickets.filter(t => t.status === "Resolved").length;

    const getStatusStyle = (status) => {
        if (status === 'Pending' || status === 'Open') return { bg: '#fef2f2', color: '#ef4444', border: '#fca5a5', icon: <AlertTriangle size={14} /> };
        if (status === 'In Progress') return { bg: '#fffbeb', color: '#d97706', border: '#fde68a', icon: <Clock size={14} /> };
        return { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', icon: <CheckCircle size={14} /> };
    };

    const getRoleColor = (role) => {
        const lowerRole = role?.toLowerCase();
        switch (lowerRole) {
            case 'student': return '#0284c7';
            case 'faculty': return '#8b5cf6';
            case 'hod': return '#1d4ed8';
            default: return '#64748b';
        }
    };

    return (
        <DashboardLayout title="Grievance Redressal" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>

                {error && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '15px', borderRadius: '8px', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' }}>
                        <ShieldAlert size={20} /> {error}
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #ef4444', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' }}>Open Issues</p>
                        <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#0f172a', fontWeight: '800' }}>{openCount}</h3>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #d97706', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' }}>In Progress</p>
                        <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#0f172a', fontWeight: '800' }}>{progressCount}</h3>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #16a34a', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' }}>Resolved</p>
                        <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#0f172a', fontWeight: '800' }}>{resolvedCount}</h3>
                    </div>
                </div>

                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>

                    <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                        <div>
                            <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <MessageSquare size={22} color="#0284c7" /> Central Redressal Desk
                            </h4>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Manage requests from all stakeholders in the college.</p>
                        </div>

                        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px', background: 'white' }}>
                                <Filter size={16} color="#64748b" />
                                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '600' }}>
                                    <option value="All">All Statuses</option>
                                    <option value="Open">Open</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Resolved">Resolved</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px', background: 'white' }}>
                                <User size={16} color="#64748b" />
                                <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', padding: '10px 0', color: '#334155', fontWeight: '600' }}>
                                    <option value="All">All Roles</option>
                                    <option value="Student">Students</option>
                                    <option value="Faculty">Faculty</option>
                                    <option value="HOD">HODs</option>
                                </select>
                            </div>
                            <div style={{ position: 'relative', background: 'white', borderRadius: '6px' }}>
                                <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
                                <input type="text" placeholder="Search Title..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', minWidth: '200px', padding: '10px 10px 10px 38px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }} />
                            </div>
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
                        {loading ? <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>Loading grievance tickets...</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                                        <th style={{ padding: '15px' }}>Date</th>
                                        <th style={{ padding: '15px' }}>Sender & Role</th>
                                        <th style={{ padding: '15px', width: '35%' }}>Subject</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Status</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTickets.length === 0 ? (
                                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No grievances found.</td></tr>
                                    ) : (
                                        filteredTickets.map((ticket) => {
                                            const displayStatus = ticket.status === 'Pending' ? 'Open' : ticket.status;
                                            const statusStyle = getStatusStyle(displayStatus);
                                            const roleColor = getRoleColor(ticket.senderRole);

                                            return (
                                                <tr key={ticket._id} style={{ borderBottom: '1px solid #e2e8f0', transition: '0.2s', background: displayStatus === 'Open' ? '#f8fafc' : 'transparent' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = displayStatus === 'Open' ? '#f8fafc' : 'transparent'}>

                                                    <td style={{ padding: '15px', color: '#64748b', fontSize: '0.85rem' }}>
                                                        {new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                                    </td>

                                                    <td style={{ padding: '15px' }}>
                                                        <div style={{ fontWeight: '700', color: '#334155' }}>{ticket.senderName}</div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: roleColor, background: `${roleColor}15`, padding: '2px 6px', borderRadius: '4px' }}>
                                                                {ticket.senderRole}
                                                            </span>
                                                            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{ticket.senderDepartment}</span>
                                                        </div>
                                                    </td>

                                                    <td style={{ padding: '15px' }}>
                                                        <div style={{ fontWeight: '600', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px' }}>
                                                            {ticket.title}
                                                        </div>
                                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{ticket.category}</div>
                                                    </td>

                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', border: `1px solid ${statusStyle.border}`, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                            {statusStyle.icon} {displayStatus}
                                                        </span>
                                                    </td>

                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        <button onClick={() => { setSelectedTicket(ticket); setSuccessMsg(""); }} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', margin: '0 auto', transition: '0.2s' }}>
                                                            <Eye size={16} /> Open
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* ---------- TICKET DETAIL & REPLY MODAL ---------- */}
                {selectedTicket && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                        <div style={{ background: '#f8fafc', borderRadius: '12px', width: '95%', maxWidth: '800px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>

                            <div style={{ padding: '20px 25px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '12px 12px 0 0' }}>
                                <div>
                                    <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        {selectedTicket.title} <span style={{ fontSize: '0.85rem', fontWeight: '600', background: '#f1f5f9', color: '#64748b', padding: '4px 8px', borderRadius: '4px' }}>{selectedTicket.status === 'Pending' ? 'Open' : selectedTicket.status}</span>
                                    </h3>
                                </div>
                                <button onClick={() => setSelectedTicket(null)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                            </div>

                            <div style={{ padding: '25px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>

                                {successMsg && (
                                    <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '8px', color: '#16a34a', border: '1px solid #bbf7d0', textAlign: 'center', fontWeight: '600', fontSize: '0.9rem' }}>
                                        {successMsg}
                                    </div>
                                )}

                                <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: `${getRoleColor(selectedTicket.senderRole)}20`, color: getRoleColor(selectedTicket.senderRole), display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: '800', textTransform: 'uppercase' }}>
                                                {selectedTicket.senderName.charAt(0)}
                                            </div>
                                            <div>
                                                <h5 style={{ margin: 0, color: '#1e293b', fontSize: '1rem' }}>{selectedTicket.senderName}</h5>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>
                                                    <span style={{ textTransform: 'capitalize' }}>{selectedTicket.senderRole}</span> | {selectedTicket.senderDepartment}

                                                    {(selectedTicket.senderRole?.toLowerCase() === 'student') && (
                                                        <>
                                                            {' '} | Reg No: {selectedTicket.senderRegNo || "N/A"}
                                                            {' '} | Sem: {selectedTicket.senderSemester || "N/A"}
                                                        </>
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                        <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}><Calendar size={12} style={{ display: 'inline', verticalAlign: 'text-top' }} /> {new Date(selectedTicket.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p style={{ margin: 0, color: '#334155', fontSize: '0.95rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                        {selectedTicket.description}
                                    </p>
                                </div>

                                {selectedTicket.replies?.map((reply, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: reply.sender === 'Principal' ? 'flex-end' : 'flex-start' }}>
                                        <div style={{ background: reply.sender === 'Principal' ? '#f0f9ff' : 'white', border: `1px solid ${reply.sender === 'Principal' ? '#bae6fd' : '#e2e8f0'}`, padding: '15px', borderRadius: '8px', maxWidth: '80%', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', marginBottom: '5px' }}>
                                                <span style={{ fontSize: '0.85rem', fontWeight: '800', color: reply.sender === 'Principal' ? '#0284c7' : '#1e293b' }}>
                                                    {reply.sender === 'Principal' ? 'You (Principal)' : selectedTicket.senderName}
                                                </span>
                                            </div>
                                            <p style={{ margin: 0, color: '#334155', fontSize: '0.95rem', lineHeight: '1.5' }}>{reply.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ background: 'white', padding: '20px', borderTop: '1px solid #e2e8f0', borderRadius: '0 0 12px 12px' }}>
                                <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px dashed #cbd5e1' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', display: 'flex', alignItems: 'center' }}><Tag size={14} style={{ marginRight: '5px' }} /> Update Status:</span>
                                    {selectedTicket.status !== 'In Progress' && <button onClick={() => handleStatusChange('In Progress')} disabled={submitting} style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>Mark In-Progress</button>}
                                    {selectedTicket.status !== 'Resolved' && <button onClick={() => handleStatusChange('Resolved')} disabled={submitting} style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>Mark Resolved</button>}
                                </div>

                                <form onSubmit={handleReplySubmit} style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        type="text"
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Type your official reply here..."
                                        style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem' }}
                                        disabled={submitting}
                                    />
                                    <button type="submit" disabled={!replyText.trim() || submitting} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '0 20px', borderRadius: '8px', fontWeight: '600', cursor: (!replyText.trim() || submitting) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Send size={18} /> Send
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AllGrievances;
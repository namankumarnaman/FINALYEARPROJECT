import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Send, AlertCircle, CheckCircle, Clock, Ticket, MessageSquare, Loader2, ChevronDown, ChevronUp } from "lucide-react";

const HelpDesk = () => {

    const { token, user } = useAuth();

    const [activeTab, setActiveTab] = useState("doubt");

    const [queries, setQueries] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [loadingDoubts, setLoadingDoubts] = useState(true);
    const [submittingDoubt, setSubmittingDoubt] = useState(false);
    const [showAllDoubts, setShowAllDoubts] = useState(false);
    const [doubtForm, setDoubtForm] = useState({ facultyId: "", subject: "", title: "", message: "" });

    const [tickets, setTickets] = useState([]);
    const [loadingTickets, setLoadingTickets] = useState(true);
    const [submittingTicket, setSubmittingTicket] = useState(false);
    const [showAllTickets, setShowAllTickets] = useState(false);
    const [expandedTicket, setExpandedTicket] = useState(null);
    const [ticketForm, setTicketForm] = useState({ category: "", title: "", description: "" });

    const fetchAllData = async () => {
        setLoadingDoubts(true);
        setLoadingTickets(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };

            const [queriesRes, facultyRes, ticketsRes] = await Promise.all([
                axios.get("http://127.0.0.1:5000/api/query/student-queries", { headers }).catch(() => ({ data: [] })),
                axios.get("http://127.0.0.1:5000/api/query/my-faculties", { headers }).catch(() => ({ data: [] })),
                axios.get("http://127.0.0.1:5000/api/grievance/student/my-tickets", { headers }).catch(() => ({ data: [] }))
            ]);

            setQueries(queriesRes.data);
            setFaculties(facultyRes.data);
            setTickets(ticketsRes.data);
        } catch (err) {
            console.error("Failed to fetch data:", err);
        } finally {
            setLoadingDoubts(false);
            setLoadingTickets(false);
        }
    };

    useEffect(() => {
        if (token) fetchAllData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const displayedQueries = showAllDoubts ? queries : queries.slice(0, 3);
    const displayedTickets = showAllTickets ? tickets : tickets.slice(0, 3);

    const getStatusColor = (status) => {
        if (status === "Resolved") return { bg: "#dcfce7", text: "#16a34a", border: "#bbf7d0", icon: <CheckCircle size={14} /> };
        if (status === "In Progress") return { bg: "#e0f2fe", text: "#0284c7", border: "#bae6fd", icon: <Clock size={14} /> };
        if (status === "Rejected") return { bg: "#fef2f2", text: "#dc2626", border: "#fca5a5", icon: <AlertCircle size={14} /> };
        return { bg: "#fef3c7", text: "#d97706", border: "#fde68a", icon: <AlertCircle size={14} /> };
    };

    const handleDoubtChange = (e) => {
        const { name, value } = e.target;
        if (name === "facultyId") {
            const selectedFaculty = faculties.find(fac => fac._id === value);
            const autoSubject = (selectedFaculty && selectedFaculty.subjects.length === 1) ? selectedFaculty.subjects[0] : "";
            setDoubtForm(prev => ({ ...prev, facultyId: value, subject: autoSubject }));
        } else {
            setDoubtForm(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleDoubtSubmit = async (e) => {
        e.preventDefault();
        setSubmittingDoubt(true);
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/query/create", doubtForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Doubt sent to faculty successfully!");
            setQueries([res.data.query, ...queries]);
            setDoubtForm({ facultyId: "", subject: "", title: "", message: "" });
        } catch (err) {
            alert("Failed to send doubt. Please try again.");
        } finally {
            setSubmittingDoubt(false);
        }
    };

    const getReceiverRole = (category) => {
        if (!category) return "principal";
        if (category.includes("Academic")) return "hod";
        if (category.includes("Library")) return "library";
        if (category.includes("Hostel")) return "hostel";

        if (category.includes("Examinations") || category.includes("Fee") || category.includes("Technical")) return "principal";

        return "principal";
    };

    const handleTicketSubmit = async (e) => {
        e.preventDefault();
        if (!ticketForm.category || !ticketForm.title || !ticketForm.description) return alert("Please fill all fields.");

        setSubmittingTicket(true);
        try {
            const receiverRole = getReceiverRole(ticketForm.category);
            const studentBranch = user?.branch || user?.department || "General";

            const payload = {
                title: ticketForm.title,
                description: ticketForm.description,
                category: ticketForm.category,
                receiverRole: receiverRole,
                senderName: user?.name || "Student",
                senderRole: "student",
                senderDepartment: studentBranch,
                senderRegNo: user?.userId || "N/A",
                senderSemester: user?.semester || "N/A"
            };

            await axios.post("http://127.0.0.1:5000/api/grievance/create", payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert("Ticket raised successfully! It has been routed to the respective department.");

            fetchAllData();
            setTicketForm({ category: "", title: "", description: "" });
        } catch (err) {
            alert("Failed to submit ticket. Please try again.");
        } finally {
            setSubmittingTicket(false);
        }
    };

    const activeFaculty = faculties.find(fac => fac._id === doubtForm.facultyId);
    const availableSubjects = activeFaculty ? activeFaculty.subjects : [];

    return (
        <DashboardLayout title="Student Support & Help Desk" role="student">

            <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px', flexWrap: 'wrap' }}>
                <button
                    onClick={() => setActiveTab('doubt')}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: activeTab === 'doubt' ? '#0284c7' : 'transparent', color: activeTab === 'doubt' ? 'white' : '#64748b', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }}
                >
                    <MessageSquare size={18} /> Ask a Doubt (Faculty)
                </button>
                <button
                    onClick={() => setActiveTab('ticket')}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: activeTab === 'ticket' ? '#0f172a' : 'transparent', color: activeTab === 'ticket' ? 'white' : '#64748b', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }}
                >
                    <Ticket size={18} /> College Help Desk (Tickets)
                </button>
            </div>

            <div className="dashboard-grid" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

                {activeTab === 'doubt' && (
                    <>
                        <div className="left-col" style={{ flex: '1.5', minWidth: '350px' }}>
                            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <MessageSquare size={20} color="#0284c7" />
                                    <h4 style={{ margin: 0, color: '#1e293b' }}>Ask Academic Doubt</h4>
                                </div>

                                <form onSubmit={handleDoubtSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                                        <div style={{ flex: 1, minWidth: '200px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.85rem', color: '#475569' }}>Select Assigned Faculty <span style={{ color: 'red' }}>*</span></label>
                                            <select name="facultyId" value={doubtForm.facultyId} onChange={handleDoubtChange} required style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none', background: '#f8fafc', color: '#334155' }}>
                                                <option value="">-- Choose Faculty --</option>
                                                {faculties.length === 0 ? (
                                                    <option value="" disabled>No faculties assigned yet</option>
                                                ) : (
                                                    faculties.map(fac => (
                                                        <option key={fac._id} value={fac._id}>{fac.name} ({fac.department})</option>
                                                    ))
                                                )}
                                            </select>
                                        </div>
                                        <div style={{ flex: 1, minWidth: '200px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.85rem', color: '#475569' }}>Subject Name <span style={{ color: 'red' }}>*</span></label>
                                            <select name="subject" value={doubtForm.subject} onChange={handleDoubtChange} required disabled={!doubtForm.facultyId} style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none', background: doubtForm.facultyId ? '#f8fafc' : '#e2e8f0', color: '#334155', cursor: doubtForm.facultyId ? 'pointer' : 'not-allowed' }}>
                                                <option value="">-- Select Subject --</option>
                                                {availableSubjects.map((subj, idx) => (
                                                    <option key={idx} value={subj}>{subj}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.85rem', color: '#475569' }}>Doubt Topic <span style={{ color: 'red' }}>*</span></label>
                                        <input type="text" name="title" value={doubtForm.title} onChange={handleDoubtChange} required placeholder="Brief summary of your doubt" style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.85rem', color: '#475569' }}>Description <span style={{ color: 'red' }}>*</span></label>
                                        <textarea name="message" value={doubtForm.message} onChange={handleDoubtChange} required rows="5" placeholder="Explain what you didn't understand..." style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', resize: 'none', outline: 'none', fontFamily: 'inherit' }}></textarea>
                                    </div>
                                    <button type="submit" disabled={submittingDoubt || faculties.length === 0} style={{ width: '100%', padding: '14px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', cursor: (submittingDoubt || faculties.length === 0) ? 'not-allowed' : 'pointer', opacity: faculties.length === 0 ? 0.7 : 1 }}>
                                        {submittingDoubt ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                        {submittingDoubt ? 'Sending...' : 'Send Doubt'}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="right-col" style={{ flex: '1', minWidth: '300px' }}>
                            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', height: '100%' }}>
                                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                                    <h4 style={{ margin: 0, color: '#1e293b' }}>My Doubts & Replies</h4>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {loadingDoubts ? (
                                        <p style={{ textAlign: 'center', color: '#64748b' }}>Loading history...</p>
                                    ) : queries.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#94a3b8', background: '#f8fafc', padding: '20px', borderRadius: '8px' }}>You haven't asked any doubts yet.</p>
                                    ) : displayedQueries.map((query) => {
                                        const statusStyle = getStatusColor(query.status);
                                        return (
                                            <div key={query._id} style={{ padding: '15px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#fff' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', gap: '10px' }}>
                                                    <strong style={{ color: '#1e293b', fontSize: '0.95rem', lineHeight: '1.3' }}>{query.title}</strong>
                                                    <span style={{ fontSize: '0.75rem', background: statusStyle.bg, color: statusStyle.text, border: `1px solid ${statusStyle.border}`, padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        {statusStyle.icon} {query.status}
                                                    </span>
                                                </div>
                                                <div style={{ marginBottom: '10px' }}>
                                                    <span style={{ fontSize: '0.8rem', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>To: {query.faculty?.name} ({query.subject})</span>
                                                </div>
                                                {query.status === 'Resolved' && query.reply && (
                                                    <div style={{ background: '#f0fdf4', borderLeft: '3px solid #16a34a', padding: '10px', borderRadius: '4px', marginBottom: '10px', fontSize: '0.85rem' }}>
                                                        <strong style={{ color: '#16a34a', display: 'block', marginBottom: '4px' }}>Faculty Reply:</strong>
                                                        <span style={{ color: '#334155' }}>{query.reply}</span>
                                                    </div>
                                                )}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #e2e8f0', paddingTop: '10px' }}>
                                                    <small style={{ color: '#94a3b8', fontWeight: '500' }}>{new Date(query.createdAt).toLocaleDateString()}</small>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {queries.length > 3 && (
                                    <button onClick={() => setShowAllDoubts(!showAllDoubts)} style={{ width: '100%', padding: '10px', background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', marginTop: '20px', cursor: 'pointer' }}>
                                        {showAllDoubts ? "Show Less" : "View All Doubts"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {/* TAB 2: COLLEGE HELP DESK (TICKETS) */}
                {activeTab === 'ticket' && (
                    <>
                        <div className="left-col" style={{ flex: '1.5', minWidth: '350px' }}>
                            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Ticket size={20} color="#0f172a" />
                                    <h4 style={{ margin: 0, color: '#1e293b' }}>Raise Admin/Tech Ticket</h4>
                                </div>

                                <form style={{ display: 'flex', flexDirection: 'column', gap: '18px' }} onSubmit={handleTicketSubmit}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.85rem', color: '#475569' }}>Category / Department <span style={{ color: 'red' }}>*</span></label>
                                        <select value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })} required style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none', background: '#f8fafc', color: '#334155' }}>
                                            <option value="">-- Select Category --</option>
                                            <option value="Academic & Classes">Academics & Classes (To HOD)</option>
                                            <option value="Library Services">Library Services (To Librarian)</option>
                                            <option value="Hostel & Mess">Hostel & Mess (To Warden)</option>
                                            <option value="Examinations & Results">Examinations & Results (To Admin /Principal)</option>
                                            <option value="Fee & Accounts">Fee & Accounts (To Admin /Principal)</option>
                                            <option value="Technical / Portal Bug">Technical Bug / Portal Issue (To Admin /Principal)</option>
                                        </select>
                                        <small style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>Your ticket will be automatically routed to the relevant authority.</small>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.85rem', color: '#475569' }}>Subject <span style={{ color: 'red' }}>*</span></label>
                                        <input type="text" value={ticketForm.title} onChange={(e) => setTicketForm({ ...ticketForm, title: e.target.value })} required placeholder="Brief summary of the issue" style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.85rem', color: '#475569' }}>Detailed Description <span style={{ color: 'red' }}>*</span></label>
                                        <textarea value={ticketForm.description} onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })} required rows="5" placeholder="Describe your problem here..." style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', resize: 'none', outline: 'none', fontFamily: 'inherit' }}></textarea>
                                    </div>
                                    <button type="submit" disabled={submittingTicket} style={{ width: '100%', padding: '14px', background: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', cursor: submittingTicket ? 'not-allowed' : 'pointer', opacity: submittingTicket ? 0.7 : 1 }}>
                                        {submittingTicket ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                        {submittingTicket ? 'Submitting...' : 'Submit Ticket'}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="right-col" style={{ flex: '1', minWidth: '300px' }}>
                            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', height: '100%' }}>
                                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                                    <h4 style={{ margin: 0, color: '#1e293b' }}>My Ticket History</h4>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {loadingTickets ? (
                                        <p style={{ textAlign: 'center', color: '#64748b' }}>Loading tickets...</p>
                                    ) : tickets.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#94a3b8', background: '#f8fafc', padding: '20px', borderRadius: '8px' }}>You haven't raised any tickets yet.</p>
                                    ) : displayedTickets.map((ticket, idx) => {
                                        const statusStyle = getStatusColor(ticket.status);
                                        const isExpanded = expandedTicket === ticket._id;

                                        return (
                                            <div key={ticket._id || idx} style={{ padding: '15px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#fff' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', gap: '10px' }}>
                                                    <strong style={{ color: '#1e293b', fontSize: '0.95rem', lineHeight: '1.3' }}>{ticket.title}</strong>
                                                    <span style={{ fontSize: '0.75rem', background: statusStyle.bg, color: statusStyle.text, border: `1px solid ${statusStyle.border}`, padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                                                        {statusStyle.icon} {ticket.status === 'Pending' ? 'Open' : ticket.status}
                                                    </span>
                                                </div>
                                                <div style={{ marginBottom: '10px' }}>
                                                    <span style={{ fontSize: '0.8rem', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{ticket.category}</span>
                                                </div>

                                                {/* Expandable Replies Section */}
                                                {isExpanded && (
                                                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '6px', marginTop: '10px', marginBottom: '10px', fontSize: '0.85rem' }}>
                                                        <p style={{ margin: '0 0 10px 0', color: '#475569' }}><strong>Your Issue:</strong> {ticket.description}</p>

                                                        {ticket.replies && ticket.replies.length > 0 ? (
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px dashed #cbd5e1', paddingTop: '10px' }}>
                                                                {ticket.replies.map((reply, i) => (
                                                                    <div key={i} style={{ background: 'white', padding: '8px', borderRadius: '4px', borderLeft: `3px solid ${reply.sender === 'student' || reply.sender === 'Student' ? '#cbd5e1' : '#0284c7'}` }}>
                                                                        <strong style={{ color: reply.sender === 'student' || reply.sender === 'Student' ? '#64748b' : '#0284c7' }}>{reply.sender}:</strong> {reply.text}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p style={{ margin: '10px 0 0 0', color: '#94a3b8', fontStyle: 'italic', borderTop: '1px dashed #cbd5e1', paddingTop: '10px' }}>No replies from authority yet.</p>
                                                        )}
                                                    </div>
                                                )}

                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #e2e8f0', paddingTop: '10px' }}>
                                                    <small style={{ color: '#94a3b8', fontWeight: '500' }}>{new Date(ticket.createdAt).toLocaleDateString()}</small>
                                                    <button
                                                        onClick={() => setExpandedTicket(isExpanded ? null : ticket._id)}
                                                        style={{ background: 'none', border: 'none', color: '#0f172a', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                    >
                                                        {isExpanded ? <>Hide Details <ChevronUp size={14} /></> : <>View Details <ChevronDown size={14} /></>}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {tickets.length > 3 && (
                                    <button onClick={() => setShowAllTickets(!showAllTickets)} style={{ width: '100%', padding: '10px', background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', marginTop: '20px', cursor: 'pointer' }}>
                                        {showAllTickets ? "Show Less" : "View All Tickets"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </>
                )}

            </div>
        </DashboardLayout>
    );
};

export default HelpDesk;
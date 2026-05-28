import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { AlertCircle, BookOpen, Clock, CreditCard, Info, CheckCircle, Search, Library } from "lucide-react";
import { useNavigate } from "react-router-dom"; 
import { useAuth } from "../../context/AuthContext";

const StudentLibrary = () => {
  const navigate = useNavigate();
  const { token } = useAuth();

  // States
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [allBooks, setAllBooks] = useState([]); // Database ki saari books ke liye
  const [catalogSearch, setCatalogSearch] = useState(""); // Search input ke liye
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch data from backend
  useEffect(() => {
      const fetchData = async () => {
          try {
              const config = { headers: { Authorization: `Bearer ${token}` } };
              
              // Dono APIs ek sath call karenge fast loading ke liye
              const [myBooksRes, allBooksRes] = await Promise.all([
                  axios.get("http://127.0.0.1:5000/api/library/my-books", config),
                  axios.get("http://127.0.0.1:5000/api/library/books", config)
              ]);

              // 1. Setup Library Catalog (All Books)
              setAllBooks(allBooksRes.data);

              // 2. Setup My Issued Books & Fines
              const processedBooks = myBooksRes.data.map(issue => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0); 
                  
                  const due = new Date(issue.dueDate);
                  due.setHours(0, 0, 0, 0); 

                  const diffTime = due.getTime() - today.getTime();
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                  let status = "Safe";
                  let daysRemaining = 0;
                  let daysOverdue = 0;
                  let calculatedFine = 0;

                  if (diffDays < 0) {
                      status = "Overdue";
                      daysOverdue = Math.abs(diffDays);
                      calculatedFine = daysOverdue * 15; // ₹15 per day fine
                  } else {
                      daysRemaining = diffDays;
                  }

                  return {
                      issueId: issue._id,
                      id: issue.book.isbn, 
                      title: issue.book.title,
                      author: issue.book.author,
                      issueDate: new Date(issue.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                      dueDate: new Date(issue.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                      status: status,
                      daysRemaining: daysRemaining,
                      daysOverdue: daysOverdue,
                      fine: calculatedFine
                  };
              });

              setIssuedBooks(processedBooks);
          } catch (err) {
              console.error("Error fetching library data", err);
              setError("Failed to load your library records.");
          } finally {
              setLoading(false);
          }
      };

      if (token) fetchData();
  }, [token]);

  // Calculate total fine dynamically
  const totalFine = issuedBooks.reduce((sum, book) => sum + book.fine, 0);

  const handlePayFine = () => {
    navigate('/student/fees', { state: { libraryFine: totalFine } }); 
  };

  // Live Search Filter Logic
  const searchResults = catalogSearch.trim() === "" ? [] : allBooks.filter(b => 
      b.title?.toLowerCase().includes(catalogSearch.toLowerCase()) || 
      b.author?.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      b.isbn?.includes(catalogSearch)
  );

  if (loading) {
      return (
          <DashboardLayout title="My Library" role="student">
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: '#64748b' }}>
                  Loading Library Records...
              </div>
          </DashboardLayout>
      );
  }

  return (
    <DashboardLayout title="My Library" role="student">
      
      {/* Error Message */}
      {error && (
          <div style={{ marginBottom: '20px', padding: '12px 20px', background: '#fef2f2', borderLeft: '4px solid #ef4444', borderRadius: '8px', color: '#b91c1c', fontWeight: '600' }}>
              {error}
          </div>
      )}

      {/* Top Reminder / Alert Banner */}
      {totalFine > 0 ? (
          <div style={{ marginBottom: '20px', padding: '15px 20px', background: '#fef2f2', borderLeft: '4px solid #ef4444', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#b91c1c', fontWeight: '600' }}>
                <AlertCircle size={24} /> 
                <div>
                    <span style={{ display: 'block', fontSize: '1.05rem' }}>Library Dues Pending: ₹ {totalFine}</span>
                    <span style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: 'normal' }}>Please clear your fines. Fine is calculated at ₹15/day for overdue books.</span>
                </div>
            </div>
            <button onClick={handlePayFine} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)' }}>
                <CreditCard size={18} /> Pay ₹{totalFine} Now
            </button>
          </div>
      ) : (
          <div style={{ marginBottom: '20px', padding: '12px 20px', background: '#f0fdf4', borderLeft: '4px solid #10b981', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', color: '#15803d', fontWeight: '600' }}>
            <CheckCircle size={20} /> You have no pending library fines. Great job returning books on time!
          </div>
      )}

      {/* ========================================= */}
      {/* 1. SEARCH LIBRARY CATALOG (NEW FEATURE) */}
      {/* ========================================= */}
      <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '25px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
              <Library size={22} color="#0ea5e9" />
              <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.15rem' }}>Check Book Availability</h4>
          </div>
          
          <div style={{ position: 'relative' }}>
              <Search size={20} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                  type="text" 
                  placeholder="Type book name, author, or ISBN to search..." 
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  style={{ width: '100%', padding: '14px 15px 14px 45px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', background: '#f8fafc', transition: '0.2s' }} 
                  onFocus={e => e.target.style.background = '#fff'}
              />
          </div>

          {/* Search Results Area */}
          {catalogSearch.trim() !== "" && (
              <div style={{ marginTop: '15px', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                  {searchResults.length > 0 ? (
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.85rem' }}>
                              <tr>
                                  <th style={{ padding: '12px 15px' }}>Book Title & Author</th>
                                  <th style={{ padding: '12px 15px' }}>ISBN</th>
                                  <th style={{ padding: '12px 15px', textAlign: 'center' }}>Availability</th>
                              </tr>
                          </thead>
                          <tbody>
                              {searchResults.slice(0, 5).map((book) => ( // Top 5 results dikhayenge UI clean rakhne ke liye
                                  <tr key={book._id} style={{ borderTop: '1px solid #e2e8f0', background: 'white' }}>
                                      <td style={{ padding: '12px 15px' }}>
                                          <strong style={{ display: 'block', color: '#0f172a' }}>{book.title}</strong>
                                          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>By {book.author}</span>
                                      </td>
                                      <td style={{ padding: '12px 15px', color: '#64748b', fontSize: '0.9rem' }}>{book.isbn}</td>
                                      <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                                          {book.availableCopies > 0 ? (
                                              <span style={{ background: '#dcfce7', color: '#16a34a', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                  {book.availableCopies} Available
                                              </span>
                                          ) : (
                                              <span style={{ background: '#fee2e2', color: '#dc2626', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                  Out of Stock
                                              </span>
                                          )}
                                      </td>
                                  </tr>
                              ))}
                              {searchResults.length > 5 && (
                                  <tr>
                                      <td colSpan="3" style={{ textAlign: 'center', padding: '10px', fontSize: '0.85rem', color: '#64748b', background: '#f8fafc' }}>
                                          + {searchResults.length - 5} more results found. Keep typing to narrow down.
                                      </td>
                                  </tr>
                              )}
                          </tbody>
                      </table>
                  ) : (
                      <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.95rem' }}>
                          No books found matching "{catalogSearch}"
                      </div>
                  )}
              </div>
          )}
      </div>

      {/* ========================================= */}
      {/* 2. MAIN LIBRARY CARD (MY ISSUED BOOKS) */}
      {/* ========================================= */}
      <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        
        <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: '#1e293b' }}>
                <BookOpen size={20} color="#0284c7" /> My Issued Books
            </h4>
            <span style={{ background: '#f8fafc', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', color: '#475569', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Info size={16} color="#64748b" /> Max Issue Limit: 15 Days
            </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f0f9ff', color: '#0284c7', borderBottom: '2px solid #0284c7' }}>
                        <th style={{ padding: '15px', whiteSpace: 'nowrap', width: '60px' }}>Sl No.</th>
                        <th style={{ padding: '15px', whiteSpace: 'nowrap' }}>Accession/ISBN No.</th>
                        <th style={{ padding: '15px', minWidth: '220px' }}>Book Name & Author</th>
                        <th style={{ padding: '15px', whiteSpace: 'nowrap' }}>Due Date</th>
                        <th style={{ padding: '15px', textAlign: 'center', whiteSpace: 'nowrap' }}>Status</th>
                        <th style={{ padding: '15px', textAlign: 'center', whiteSpace: 'nowrap' }}>Fine (₹15/day)</th>
                    </tr>
                </thead>
                <tbody>
                    {issuedBooks.length === 0 ? (
                        <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#64748b', fontWeight: '500' }}>
                                You currently have no books issued.
                            </td>
                        </tr>
                    ) : (
                        issuedBooks.map((book, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', background: book.status === 'Overdue' ? '#fff1f2' : 'transparent', transition: '0.2s' }}>
                                
                                <td style={{ padding: '15px', fontWeight: '600', color: '#64748b' }}>
                                    {idx + 1}
                                </td>

                                <td style={{ padding: '15px', fontWeight: '600', color: '#64748b' }}>
                                    {book.id}
                                </td>
                                
                                <td style={{ padding: '15px' }}>
                                    <strong style={{ color: '#1e293b', display: 'block', fontSize: '1rem', marginBottom: '3px' }}>{book.title}</strong>
                                    <span style={{ color: '#64748b', fontSize: '0.85rem' }}>By {book.author}</span>
                                </td>
                                
                                <td style={{ padding: '15px', color: book.status === 'Overdue' ? '#ef4444' : '#0284c7', fontWeight: '700', fontSize: '0.9rem' }}>
                                    {book.dueDate}
                                </td>
                                
                                <td style={{ padding: '15px', textAlign: 'center' }}>
                                    {book.status === 'Overdue' ? (
                                        <span style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                                            <AlertCircle size={12}/> Overdue by {book.daysOverdue} days
                                        </span>
                                    ) : (
                                        <span style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                                            <Clock size={12}/> Due in {book.daysRemaining} days
                                        </span>
                                    )}
                                </td>
                                
                                <td style={{ padding: '15px', textAlign: 'center', fontWeight: '800', fontSize: '1.05rem', color: book.fine > 0 ? '#ef4444' : '#10b981' }}>
                                    ₹ {book.fine}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentLibrary;
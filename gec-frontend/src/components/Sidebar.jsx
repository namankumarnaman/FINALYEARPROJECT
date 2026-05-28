import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, FileText, Award, Calendar, BookOpen,
  PenTool, DollarSign, Bell, LifeBuoy, Users,
  UploadCloud, MessageSquare, BarChart2, Book, ClipboardCheck,
  Building, Briefcase, Layers, CalendarDays, AlertCircle, X, BookMarked, Coffee, UserPlus, Contact, CreditCard, Wrench, Globe,BellRing, Home
} from 'lucide-react';
import '../styles/Dashboard.css';

const Sidebar = ({ role, isOpen, closeSidebar }) => {

  // --- 1. STUDENT MENU ---
  const studentMenu = [
    { title: 'Dashboard', path: '/student/dashboard', icon: <LayoutDashboard size={20} /> },
    { title: 'Syllabus', path: '/student/syllabus', icon: <Layers size={20} /> },
    { title: 'Attendance', path: '/student/attendance', icon: <ClipboardList size={20} /> },
    { title: 'Internal Marks', path: '/student/internal-marks', icon: <FileText size={20} /> },
    { title: 'Time Table', path: '/student/timetable', icon: <Calendar size={20} /> },
    { title: 'Study Materials', path: '/student/materials', icon: <BookOpen size={20} /> },
    { title: 'Assignments', path: '/student/assignments', icon: <PenTool size={20} /> },
    { title: 'Fees & Payments', path: '/student/fees', icon: <DollarSign size={20} /> },
    { title: 'Hostel Info', path: '/student/hostel', icon: <Home size={20} /> },
    { title: 'Library', path: '/student/library', icon: <BookMarked size={20} /> },
    { title: 'Notices', path: '/student/notices', icon: <Bell size={20} /> },
    { title: 'Help Desk', path: '/student/help', icon: <LifeBuoy size={20} /> },
  ];

  // --- 2. FACULTY MENU ---
  const facultyMenu = [
    { title: 'Dashboard', path: '/faculty/dashboard', icon: <LayoutDashboard size={20} /> },
    { title: 'Subjects Allocated', path: '/faculty/FacultySubjects', icon: <Book size={20} /> },
    { title: 'Student List', path: '/faculty/FacultyStudents', icon: <Users size={20} /> },
    { title: 'Mark Attendance', path: '/faculty/FacultyAttendance', icon: <ClipboardCheck size={20} /> },
    { title: 'Assignments', path: '/faculty/FacultyAssignments', icon: <PenTool size={20} /> },
    { title: 'Marks / Evaluation', path: '/faculty/FacultyMarks', icon: <Award size={20} /> },
    { title: 'Study Materials', path: '/faculty/FacultyMaterials', icon: <UploadCloud size={20} /> },
    { title: 'Time Table', path: '/faculty/FacultyTimeTable', icon: <Calendar size={20} /> },
    { title: 'Leave Request', path: '/faculty/FacultyLeave', icon: <CalendarDays size={20} /> },
    { title: 'Notices & Circulars', path: '/faculty/FacultyNotice', icon: <Bell size={20} /> },
    { title: 'Student Queries', path: '/faculty/FacultyQueries', icon: <MessageSquare size={20} /> }
  ];

  // --- 3. HOD MENU ---
  const hodMenu = [
    { title: 'Dashboard', path: '/hod/dashboard', icon: <LayoutDashboard size={20} /> },
    { title: 'Department Schedule', path: '/hod/DepartmentTimeTable', icon: <Calendar size={20} /> },
    { title: 'Department Faculties', path: '/hod/faculties', icon: <Briefcase size={20} /> },
    { title: 'Department Students', path: '/hod/students', icon: <Users size={20} /> },
    { title: 'Pending Approvals', path: '/hod/HodApprovals', icon: <Book size={20} /> },
    { title: 'Assign Classes', path: '/hod/HodAssignClasses', icon: <BookOpen size={20} /> },
    { title: 'Daily Class Tracker', path: '/hod/HodTodayAttendance', icon: <ClipboardList size={20} /> },
    { title: 'Dept Reports', path: '/hod/dept-reports', icon: <BarChart2 size={20} /> },
    { title: 'Dept Notices', path: '/hod/dept-notices', icon: <Bell size={20} /> },
    { title: 'Leave Requests', path: '/hod/HodLeaveApprovals', icon: <CalendarDays size={20} /> },
    { title: 'Department Helpdesk & Grievances', path: '/hod/HodGrievance', icon: <Award size={20} /> },
  ];

  // --- 4. PRINCIPAL MENU ---
  const principalMenu = [
    { title: 'Dashboard', path: '/principal/dashboard', icon: <LayoutDashboard size={20} /> },
    { title: 'Departments', path: '/principal/AllDepartments', icon: <Building size={20} /> },
    { title: 'Faculty Management', path: '/principal/faculties', icon: <Briefcase size={20} /> },
    { title: 'Student Management', path: '/principal/All_Students', icon: <Users size={20} /> },
    { title: 'Attendance Monitor', path: '/principal/AttendanceMonitoring', icon: <ClipboardCheck size={20} /> },
    { title: 'Subjects Overview', path: '/principal/SubjectsOverview', icon: <Layers size={20} /> },
    { title: 'Academic Calendar', path: '/principal/PrincipalAcademicCalendar', icon: <CalendarDays size={20} /> },
    { title: 'Fees & Finance', path: '/principal/FinanceOverview', icon: <DollarSign size={20} /> },
    { title: 'Publish Notice', path: '/principal/PrincipalNotices', icon: <Bell size={20} /> },
    { title: 'Website Management', path: '/principal/WebsiteCMS', icon: <Globe size={20} /> },
    { title: 'Reports & Analytics', path: '/principal/PrincipalAnalytics', icon: <BarChart2 size={20} /> },
    { title: 'All Grievance', path: '/principal/AllGrievances', icon: <AlertCircle size={20} /> },
  ];

  // --- 5. ACADEMIC INCHARGE ---
  const academicMenu = [
    { title: 'Dashboard', path: '/academic_incharge/dashboard', icon: <LayoutDashboard size={20} /> },
    { title: 'Subjects Management', path: '/academic_incharge/subjects', icon: <BookOpen size={20} /> }, 
    { title: 'Master Time Table', path: '/academic_incharge/AcademicTimetable', icon: <CalendarDays size={20} /> },
    { title: 'Student Details & Attendance Tracking', path: '/academic_incharge/StudentDetails', icon: <Users size={20} /> },
    { title: 'Academic Calendar', path: '/academic_incharge/AnnualAcademicSchedule', icon: <Calendar size={20} /> },
    { title: 'Performance Reports', path: '/academic_incharge/AcademicReports', icon: <BarChart2 size={20} /> },
    { title: 'Publish Notice', path: '/academic_incharge/AcademicNotice', icon: <BellRing size={20} /> },
    { title: 'Upload Syllabus', path: '/academic_incharge/ManageSyllabus', icon: <UploadCloud size={20} /> },
];

  // --- 8. LIBRARY ---
  const libraryMenu = [
    { title: 'Dashboard', path: '/library/dashboard', icon: <LayoutDashboard size={20} /> },
    { title: 'Book Catalog', path: '/library/BookCatalog', icon: <BookMarked size={20} /> },
    { title: 'Issue & Return', path: '/library/IssueReturn', icon: <ClipboardCheck size={20} /> },
    { title: 'Library Members', path: '/library/LibraryMembers', icon: <Users size={20} /> },
    { title: 'Defaulters & Fines', path: '/library/LibraryFines', icon: <DollarSign size={20} /> },
    { title: 'Reports & Analytics', path: '/library/LibraryReports', icon: <BarChart2 size={20} /> },
  ];

  // --- 9. HOSTEL ADMIN ---
  const hostelMenu = [
    { title: 'Dashboard', path: '/hostel/dashboard', icon: <LayoutDashboard size={20} /> },
    { title: 'New Applications', path: '/hostel/HostelApplications', icon: <UserPlus size={20} /> },
    { title: 'Hostel Directory', path: '/hostel/HostelRecords', icon: <Contact size={20} /> },
    { title: 'Room Management', path: '/hostel/RoomManagement', icon: <Building size={20} /> },
    { title: 'Fee & Mess Bills', path: '/hostel/HostelBills', icon: <CreditCard size={20} /> },
    { title: 'Mess Menu', path: '/hostel/MessMenu', icon: <Coffee size={20} /> },
    { title: 'Complaints', path: '/hostel/HostelComplaints', icon: <Wrench size={20} /> },
  ];

  // --- LOGIC TO SELECT MENU DYNAMICALLY ---
  let currentMenu = [];
  let roleLabel = "";

  switch (role) {
    case 'student': currentMenu = studentMenu; roleLabel = "Student Panel"; break;
    case 'faculty': currentMenu = facultyMenu; roleLabel = "Faculty Panel"; break;
    case 'hod': currentMenu = hodMenu; roleLabel = "HOD Admin"; break;
    case 'academic_incharge': currentMenu = academicMenu; roleLabel = "Academic Portal"; break;
    case 'library': currentMenu = libraryMenu; roleLabel = "Library Admin"; break;
    case 'hostel': currentMenu = hostelMenu; roleLabel = "Hostel Admin"; break;
    case 'principal': currentMenu = principalMenu; roleLabel = "Principal Admin"; break;
    default: currentMenu = studentMenu; roleLabel = "Student Panel";
  }

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="brand-logo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src="https://res.cloudinary.com/dshdogmuk/image/upload/v1777714136/gec-sheohar-logo_pdhqud.png" alt="GEC Logo" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
          <span className="brand-text" style={{ fontSize: '1.1rem', color: 'white', fontWeight: '800' }}>GEC SHEOHAR</span>
        </div>
        <button className="mobile-close-btn" onClick={closeSidebar}><X size={24} /></button>
      </div>

      <nav className="sidebar-nav">
        {currentMenu.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            onClick={closeSidebar}
            className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
          >
            {item.icon}
            <span>{item.title}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '20px 15px', textAlign: 'center', borderTop: '2px solid var(--primary-light)', color: '#94a3b8', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
        {roleLabel}
      </div>
    </div>
  );
};

export default Sidebar;
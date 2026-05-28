import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';

// ==========================================
// --- 1. PUBLIC & INFORMATIONAL IMPORTS ---
// ==========================================
import Home from './pages/Home';
import Login from './pages/Login';
import Contact from './pages/Contact';
import PublicNotices from './pages/Notices';
import Developers from './pages/Developers';


// --- ABOUT US ---
import PrincipalMessage from './pages/PrincipalMessage';
import VisionMission from './pages/VisionMission';
import Administration from './pages/Administration';

// --- ACADEMICS ---
import Departments from './pages/Departments';
import Syllabus from './pages/Syllabus';
import AcademicCalendar from './pages/AcademicCalendar';

// --- FACILITIES & SERVICES ---
import ComputerCenter from './pages/ComputerCenter';
import CentralLibrary from './pages/CentralLibrary';
import Hostels from './pages/Hostels';
import SportsFacilities from './pages/SportsFacilities';
import MedicalFacilities from './pages/MedicalFacilities';
import GuestHouse from './pages/GuestHouse';
import Gymnasium from './pages/Gymnasium';
import Wifi from './pages/Wifi';

// --- T&P CELL ---
import AboutPlacement from './pages/AboutPlacement';
import PlacementBrochure from './pages/PlacementBrochure';
import PlacementList from './pages/PlacementList';
import GateRecord from './pages/GateRecord';

// --- GALLERY ---
import ImageGallery from './pages/ImageGallery';
import VideoGallery from './pages/VideoGallery';
import MediaGallery from './pages/MediaGallery';


// ==========================================
// --- 2. DASHBOARDS & SECURITY IMPORTS ---
// ==========================================

//Student Dashboards
import StudentDashboard from './dashboards/student/StudentDashboard';
import Attendance from './dashboards/student/Attendance';
import Fees from './dashboards/student/Fees';
import Assignments from './dashboards/student/Assignments';
import StudyMaterials from './dashboards/student/StudyMaterials';
import HelpDesk from './dashboards/student/HelpDesk';
import InternalMarks from './dashboards/student/InternalMarks';
import TimeTable from './dashboards/student/TimeTable';
import StudentNotices from './dashboards/student/Notices';
import MyProfile from './dashboards/student/MyProfile';
import Settings from './dashboards/student/Settings';
import StudentSyllabus from './dashboards/student/StudentSyllabus';
import StudentHostel from './dashboards/student/StudentHostel';
import StudentLibrary from './dashboards/student/StudentLibrary';

//faculty dashboards
import FacultyDashboard from './dashboards/faculty/FacultyDashboard';
import FacultySubjects from './dashboards/faculty/FacultySubjects';
import FacultyAttendance from './dashboards/faculty/FacultyAttendance';
import FacultyAssignments from './dashboards/faculty/FacultyAssignments';
import FacultyMarks from './dashboards/faculty/FacultyMarks';
import FacultyStudents from './dashboards/faculty/FacultyStudents';
import FacultyMaterials from './dashboards/faculty/FacultyMaterials';
import FacultyLeave from './dashboards/faculty/FacultyLeave';
import FacultyNotice from './dashboards/faculty/FacultyNotice';
import FacultyQueries from './dashboards/faculty/FacultyQueries';
import FacultyProfile from './dashboards/faculty/FacultyProfile';
import FacultyTimeTable from './dashboards/faculty/FacultyTimeTable';


// HOD Pages
import HodDashboard from './dashboards/hod/HodDashboard';
import DepartmentTimeTable from './dashboards/hod/DepartmentTimeTable';
import HodFaculties from './dashboards/hod/HodFaculties';
import HodAssignClasses from './dashboards/hod/HodAssignClasses';
import HodStudents from './dashboards/hod/HodStudents';
import HodApprovals from './dashboards/hod/HodApprovals';
import HodTodayAttendance from './dashboards/hod/HodTodayAttendance';
import HodDeptReports from './dashboards/hod/HodDeptReports';
import HodDeptNotices from './dashboards/hod/HodDeptNotices';
import HodLeaveApprovals from './dashboards/hod/HodLeaveApprovals';
import HodGrievance from './dashboards/hod/HodGrievance';
import HodProfile from './dashboards/hod/HodProfile';

// Academic Pages
import AcademicDashboard from './dashboards/academic_incharge/AcademicDashboard';
import Subjects from './dashboards/academic_incharge/Subjects';
import AcademicTimetable from './dashboards/academic_incharge/AcademicTimetable';
import StudentDetails from './dashboards/academic_incharge/StudentDetails';
import AnnualAcademicSchedule from './dashboards/academic_incharge/AnnualAcademicSchedule';
import AcademicReports from './dashboards/academic_incharge/AcademicReports';
import AcademicNotice from './dashboards/academic_incharge/AcademicNotice';
import ManageSyllabus from './dashboards/academic_incharge/ManageSyllabus';
import AcademicProfile from './dashboards/academic_incharge/AcademicProfile';

// Library Pages
import LibraryDashboard from './dashboards/library/LibraryDashboard';
import BookCatalog from './dashboards/library/BookCatalog';
import IssueReturn from './dashboards/library/IssueReturn';
import LibraryFines from './dashboards/library/LibraryFines';
import LibraryMembers from './dashboards/library/LibraryMembers';
import LibraryReports from './dashboards/library/LibraryReports';
import LibraryProfile from './dashboards/library/LibraryProfile';


// Hostel Pages
import HostelDashboard from './dashboards/hostel/HostelDashboard';
import HostelApplications from './dashboards/hostel/HostelApplications';
import HostelBills from './dashboards/hostel/HostelBills'
import HostelComplaints from './dashboards/hostel/HostelComplaints';
import HostelRecords from './dashboards/hostel/HostelRecords';
import MessMenu from './dashboards/hostel/MessMenu';
import RoomManagement from './dashboards/hostel/RoomManagement';
import HostelProfile from './dashboards/hostel/HostelProfile';

// Principal Pages
import PrincipalDashboard from './dashboards/principal/PrincipalDashboard';
import Faculties from './dashboards/principal/Faculties';
import AllDepartments from './dashboards/principal/All_Departments';
import AllStudents from './dashboards/principal/All_Students';
import AttendanceMonitoring from './dashboards/principal/AttendanceMonitoring';
import SubjectsOverview from './dashboards/principal/SubjectsOverview';
import PrincipalAcademicCalendar from './dashboards/principal/PrincipalAcademicCalendar';
import FinanceOverview from './dashboards/principal/FinanceOverview';
import PrincipalNotices from './dashboards/principal/PrincipalNotices';
import PrincipalAnalytics from './dashboards/principal/PrincipalAnalytics';
import WebsiteCMS from './dashboards/principal/WebsiteCMS';
import AllGrievances from './dashboards/principal/AllGrievances';
import PrincipalProfile from './dashboards/principal/PrincipalProfile';



function App() {
  return (
    <Router>
      <Routes>

        {/* ========================================== */}
        {/* --- PUBLIC ROUTES (Open for everyone) ---  */}
        {/* ========================================== */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/notices" element={<PublicNotices />} />
        <Route path="/developers" element={<Developers />} />


        {/* --- ABOUT US ROUTES --- */}
        <Route path="/principal-message" element={<PrincipalMessage />} />
        <Route path="/vision-mission" element={<VisionMission />} />
        <Route path="/administration" element={<Administration />} />

        {/* --- ACADEMICS ROUTES --- */}
        <Route path="/departments" element={<Departments />} />
        <Route path="/syllabus" element={<Syllabus />} />
        <Route path="/academic-calendar" element={<AcademicCalendar />} />

        {/* --- FACILITIES ROUTES --- */}
        <Route path="/computer-center" element={<ComputerCenter />} />
        <Route path="/library" element={<CentralLibrary />} />
        <Route path="/hostels" element={<Hostels />} />
        <Route path="/sports" element={<SportsFacilities />} />
        <Route path="/medical" element={<MedicalFacilities />} />
        <Route path="/guest-house" element={<GuestHouse />} />
        <Route path="/gym" element={<Gymnasium />} />
        <Route path="/wifi" element={<Wifi />} />

        {/* --- T&P CELL ROUTES --- */}
        <Route path="/about-placement" element={<AboutPlacement />} />
        <Route path="/placement-brochure" element={<PlacementBrochure />} />
        <Route path="/placement-list" element={<PlacementList />} />
        <Route path="/gate-record" element={<GateRecord />} />

        {/* --- GALLERY ROUTES --- */}
        <Route path="/image-gallery" element={<ImageGallery />} />
        <Route path="/video-gallery" element={<VideoGallery />} />
        <Route path="/media-gallery" element={<MediaGallery />} />


        {/* ========================================== */}
        {/* --- PROTECTED DASHBOARD ROUTES ---         */}
        {/* ========================================== */}

        {/* --- STUDENT ROUTES --- */}
        <Route path="/student/*" element={
          <ProtectedRoute allowedRoles={['student']}>
            <Routes>
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="MyProfile" element={<MyProfile />} />
              <Route path="settings" element={<Settings />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="internal-marks" element={<InternalMarks />} />
              <Route path="timetable" element={<TimeTable />} />
              <Route path="materials" element={<StudyMaterials />} />
              <Route path="assignments" element={<Assignments />} />
              <Route path="fees" element={<Fees />} />
              <Route path="notices" element={<StudentNotices />} />
              <Route path="help" element={<HelpDesk />} />
              <Route path="syllabus" element={<StudentSyllabus />} />
              <Route path="hostel" element={<StudentHostel />} />
              <Route path="library" element={<StudentLibrary />} />
            </Routes>
          </ProtectedRoute>
        } />

        {/* --- FACULTY ROUTES --- */}
        <Route path="/faculty/*" element={
          <ProtectedRoute allowedRoles={['faculty', 'hod']}>
            <Routes>
              <Route path="dashboard" element={<FacultyDashboard />} />
              <Route path="FacultySubjects" element={<FacultySubjects />} />
              <Route path="FacultyAttendance" element={<FacultyAttendance />} />
              <Route path="FacultyAssignments" element={<FacultyAssignments />} />
              <Route path="FacultyMarks" element={<FacultyMarks />} />
              <Route path="FacultyStudents" element={<FacultyStudents />} />
              <Route path="FacultyMaterials" element={<FacultyMaterials />} />
              <Route path="FacultyQueries" element={<FacultyQueries />} />
              <Route path="FacultyLeave" element={<FacultyLeave />} />
              <Route path="FacultyNotice" element={<FacultyNotice />} />
              <Route path="FacultyTimeTable" element={<FacultyTimeTable />} />
              <Route path="FacultyProfile" element={<FacultyProfile />} />
            </Routes>
          </ProtectedRoute>
        } />

        {/* --- HOD ROUTES --- */}
        <Route path="/hod/*" element={
          <ProtectedRoute allowedRoles={['hod']}>
            <Routes>
              <Route path="dashboard" element={<HodDashboard />} />
              <Route path="DepartmentTimeTable" element={<DepartmentTimeTable />} />
              <Route path="faculties" element={<HodFaculties />} />
              <Route path="students" element={<HodStudents />} />
              <Route path="HodApprovals" element={<HodApprovals />} />
              <Route path="HodAssignClasses" element={<HodAssignClasses />} />
              <Route path="HodTodayAttendance" element={<HodTodayAttendance />} />
              <Route path="dept-reports" element={<HodDeptReports />} />
              <Route path="dept-notices" element={<HodDeptNotices />} />
              <Route path="HodLeaveApprovals" element={<HodLeaveApprovals />} />
              <Route path="HodGrievance" element={<HodGrievance />} />
              <Route path="HodProfile" element={<HodProfile />} />
            </Routes>
          </ProtectedRoute>
        } />

        {/* --- ACADEMIC ROUTES --- */}
        <Route path="/academic_incharge/*" element={<ProtectedRoute allowedRoles={['academic_incharge']}><Routes>
          <Route path="dashboard" element={<AcademicDashboard />} />
          <Route path="Subjects" element={<Subjects />} />
          <Route path="AcademicTimetable" element={<AcademicTimetable />} />
          <Route path="StudentDetails" element={<StudentDetails />} />
          <Route path="AnnualAcademicSchedule" element={<AnnualAcademicSchedule />} />
          <Route path="AcademicReports" element={<AcademicReports />} />
          <Route path="AcademicNotice" element={<AcademicNotice />} />
          <Route path="AcademicProfile" element={<AcademicProfile />} />
          <Route path="ManageSyllabus" element={<ManageSyllabus />} />
        </Routes></ProtectedRoute>} />

        {/* --- LIBRARY ROUTES --- */}
        <Route path="/library/*" element={<ProtectedRoute allowedRoles={['library']}><Routes>
          <Route path="dashboard" element={<LibraryDashboard />} />
          <Route path="IssueReturn" element={<IssueReturn />} />
          <Route path="BookCatalog" element={<BookCatalog />} />
          <Route path="LibraryFines" element={<LibraryFines />} />
          <Route path="LibraryMembers" element={<LibraryMembers />} />
          <Route path="LibraryReports" element={<LibraryReports />} />
          <Route path="LibraryProfile" element={<LibraryProfile />} />
        </Routes></ProtectedRoute>} />

        {/* --- HOSTEL ROUTES --- */}
        <Route path="/hostel/*" element={<ProtectedRoute allowedRoles={['hostel']}><Routes>
          <Route path="dashboard" element={<HostelDashboard />} />
          <Route path="HostelApplications" element={<HostelApplications />} />
          <Route path='HostelRecords' element ={<HostelRecords />} />
          <Route path='MessMenu' element={<MessMenu />} />
          <Route path='RoomManagement' element={<RoomManagement />} />
          <Route path='HostelBills' element={<HostelBills />} />
          <Route path='HostelComplaints' element={<HostelComplaints />} />  
          <Route path='HostelProfile' element={<HostelProfile />} />
        </Routes></ProtectedRoute>} />

        {/* --- PRINCIPAL ROUTES --- */}
        <Route path="/principal/*" element={<ProtectedRoute allowedRoles={['principal']}><Routes>
          <Route path="dashboard" element={<PrincipalDashboard />} />
          <Route path="faculties" element={<Faculties />} />
          <Route path="AllDepartments" element={<AllDepartments />} />
          <Route path="All_Students" element={<AllStudents />} />
          <Route path="AttendanceMonitoring" element={<AttendanceMonitoring />} />
          <Route path="SubjectsOverview" element={<SubjectsOverview />} />
          <Route path="PrincipalAcademicCalendar" element={<PrincipalAcademicCalendar />} />
          <Route path="FinanceOverview" element={<FinanceOverview />} />
          <Route path="PrincipalNotices" element={<PrincipalNotices />} />
          <Route path="PrincipalAnalytics" element={<PrincipalAnalytics />} />
          <Route path='WebsiteCMS' element={<WebsiteCMS/>} />
          <Route path="AllGrievances" element={<AllGrievances />} />
          <Route path="PrincipalProfile" element={<PrincipalProfile />} />

        </Routes></ProtectedRoute>} />
        {/* --- CATCH ALL (Redirect to Home if route not found) --- */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </Router>
  );
}

export default App;
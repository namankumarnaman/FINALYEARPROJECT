# GEC Sheohar - College Management System
## Complete Project Structure & API Documentation

---

## 📋 Project Overview

**GEC Sheohar** is a comprehensive college management system built with:
- **Frontend**: React.js (Role-based dashboards)
- **Backend**: Node.js + Express.js
- **Database**: MongoDB
- **File Storage**: Cloudinary (for PDFs, images, documents)

**Key Features**:
- Student Management & Approvals
- Faculty & Staff Management
- Academic Planning (Subjects, TimeTable, Attendance, Marks)
- Hostel Management
- Library Management
- Leave & Grievance Management
- Financial Module (Bills, Finance Tracking)
- CMS (Content Management System)
- Query & Complaint Management

---

## 🎨 FRONTEND STRUCTURE

### Directory Layout
```
gec-frontend/
├── public/                          # Static assets
├── src/
│   ├── App.js                       # Main App component
│   ├── index.js                     # Entry point
│   ├── index.css                    # Global styles
│   ├── components/                  # Reusable components
│   │   ├── Navbar.jsx              # Top navigation bar
│   │   ├── Sidebar.jsx             # Main sidebar navigation
│   │   ├── PageSidebar.jsx         # Page-specific sidebar
│   │   ├── ProtectedRoute.jsx      # Route protection component
│   ├── context/                     # React Context
│   │   └── AuthContext.jsx         # Authentication context (user, token)
│   ├── layouts/
│   │   └── DashboardLayout.jsx     # Layout wrapper for dashboards
│   ├── dashboards/                  # Role-specific dashboards
│   │   ├── academic_incharge/       # Academic Incharge Dashboard
│   │   │   ├── AcademicDashboard.jsx
│   │   │   ├── AcademicNotice.jsx
│   │   │   ├── AcademicReports.jsx
│   │   │   ├── AcademicTimetable.jsx
│   │   │   ├── AnnualAcademicSchedule.jsx
│   │   │   ├── CollegeAttendance.jsx
│   │   │   └── Subjects.jsx
│   │   ├── faculty/                 # Faculty Dashboard
│   │   │   ├── FacultyAssignments.jsx
│   │   │   ├── FacultyStudents.jsx
│   │   │   └── ... (more faculty pages)
│   │   ├── hod/                     # HOD (Head of Department) Dashboard
│   │   ├── hostel/                  # Hostel Administrator Dashboard
│   │   ├── library/                 # Librarian Dashboard
│   │   ├── principal/               # Principal Dashboard
│   │   └── student/                 # Student Dashboard
│   ├── pages/                       # Public/General pages
│   │   ├── Home.jsx                # Landing page
│   │   ├── Login.jsx               # Login page
│   │   ├── About*.jsx              # About pages (Placement, etc.)
│   │   ├── Administration.jsx      # Admin information
│   │   ├── Departments.jsx         # Department listing
│   │   ├── Notices.jsx             # Public notices
│   │   ├── Contact.jsx             # Contact page
│   │   ├── Hostels.jsx             # Hostel information
│   │   ├── CentralLibrary.jsx      # Library information
│   │   ├── VideoGallery.jsx        # Video gallery
│   │   ├── ImageGallery.jsx        # Image gallery
│   │   ├── MediaGallery.jsx        # Media gallery
│   │   └── ... (more pages)
│   └── styles/                      # CSS files
│       ├── Dashboard.css
│       ├── Home.css
│       ├── InnerPage.css
│       ├── Login.css
│       └── Navbar.css
```

### Frontend Components Breakdown

**Key Components:**
| Component | Purpose |
|-----------|---------|
| `Navbar` | Top navigation with user profile & logout |
| `Sidebar` | Main navigation menu based on user role |
| `PageSidebar` | Context-specific sidebar for dashboards |
| `ProtectedRoute` | Protects routes that need authentication |
| `DashboardLayout` | Wrapper layout for all dashboards |

**Dashboard Roles:**
1. **Academic Incharge** - Manages academic notices, timetables, reports
2. **Faculty** - View assignments, students, mark attendance, grades
3. **HOD** - Department management, staff allocation, student reports
4. **Hostel Admin** - Hostel room allocation, complaints, bills
5. **Librarian** - Book management, student library access
6. **Principal** - System overview, global policies, reports
7. **Student** - Personal dashboard, courses, marks, hostel/library status

---

## 🔧 BACKEND STRUCTURE

### Directory Layout
```
gec-backend/
├── package.json                     # Dependencies
├── server.js                        # Main server file
├── seed.js                          # Database seeding script
├── middleware/
│   ├── auth.js                      # JWT authentication & role verification
│   └── cloudinaryConfig.js          # Cloudinary file upload config
├── models/                          # MongoDB Schemas (25 models)
│   ├── Student.js
│   ├── Faculty.js
│   ├── Principal.js
│   ├── Subject.js
│   ├── SubjectAllocation.js
│   ├── TimeTable.js
│   ├── Attendance.js
│   ├── Marks.js
│   ├── Assignment.js
│   ├── AssignmentSubmission.js
│   ├── LeaveRequest.js
│   ├── Hostel.js
│   ├── HostelApplication.js
│   ├── HostelRoom.js
│   ├── HostelBill.js
│   ├── Library.js
│   ├── Book.js
│   ├── Notice.js
│   ├── Complaint.js
│   ├── Query.js
│   ├── Grievance.js
│   ├── CMS.js
│   ├── ClashReport.js
│   ├── Classroom.js
│   └── MessMenu.js
└── routes/                          # API endpoints (17 route files)
    ├── auth.js                      # User registration, login, logout
    ├── academic.js                  # Academic management
    ├── student.js                   # Student management
    ├── faculty.js                   # Faculty management
    ├── staff.js                     # Staff management
    ├── assignments.js               # Assignment management
    ├── attendance.js                # Attendance tracking
    ├── marks.js                     # Marks & grades
    ├── materials.js                 # Study materials
    ├── hostel.js                    # Hostel management
    ├── library.js                   # Library management
    ├── leave.js                     # Leave management
    ├── finance.js                   # Finance & billing
    ├── grievance.js                 # Grievance management
    ├── notice.js                    # Notices
    ├── query.js                     # Query/Feedback
    ├── principal.js                 # Principal-only endpoints
    └── cms.js                       # Content management
```

### Database Models (MongoDB Collections)

| Model | Purpose | Key Fields |
|-------|---------|-----------|
| **Student** | Student records | regNo, name, branch, semester, email, cgpa, roomId |
| **Faculty** | Teacher/Staff records | empId, name, department, role, email |
| **Principal** | Principal records | empId, name, email |
| **Subject** | Course information | subjectCode, subjectName, branch, semester, credits |
| **SubjectAllocation** | Faculty-to-Subject assignment | faculty, subject, branch, semester, status |
| **TimeTable** | Class schedule | department, semester, day, startTime, endTime, subject, faculty |
| **Attendance** | Student attendance records | student, subject, date, status (Present/Absent) |
| **Marks** | Student grades | student, subject, internalMarks, externalMarks, totalMarks |
| **Assignment** | Course assignments | title, description, dueDate, subject, uploadedBy |
| **AssignmentSubmission** | Student submissions | assignment, student, submissionFile, submissionDate |
| **LeaveRequest** | Leave applications | student, type, startDate, endDate, reason, status |
| **Hostel** | Hostel information | hostelName, warden, totalRooms |
| **HostelRoom** | Room details | hostelName, roomNumber, floor, capacity, occupants |
| **HostelApplication** | Hostel allocation | student, hostelName, status, roomId |
| **HostelBill** | Hostel charges | student, hostelName, amount, month, paid |
| **Library** | Library info | librarian, totalBooks, openingHours |
| **Book** | Book catalog | title, author, isbn, copies, available |
| **Notice** | Announcements | title, description, category, audience, fileUrl, publishedBy |
| **Complaint** | Student complaints | student, category, description, status |
| **Query** | Student queries | student, query, response, status |
| **Grievance** | Grievance reports | student, grievance, priority, status |
| **CMS** | Web content | pageTitle, content, createdBy |
| **ClashReport** | TimeTable conflicts | timeTableId, reportedBy, reason, status |
| **Classroom** | Room resources | roomNumber, building, capacity, equipment |
| **MessMenu** | Hostel meal plans | day, breakfast, lunch, dinner |

---

## 📡 API DOCUMENTATION

### BASE URL
```
http://localhost:5000/api
```

---

### 🔐 AUTHENTICATION ENDPOINTS (`/auth`)

#### 1. **Register User**
```
POST /auth/register
Body: {
  name, regNo/empId, email, mobile, dob, 
  branch/department, semester, gender, 
  accommodation, role (student/faculty/hod/principal/library/hostel),
  password
}
Response: { message: "Registration successful", user, token }
```

#### 2. **Login**
```
POST /auth/login
Body: { email, password }
Response: { token, user: { id, name, role, branch } }
```

#### 3. **Logout**
```
POST /auth/logout
Headers: { Authorization: "Bearer <token>" }
Response: { message: "Logged out successfully" }
```

#### 4. **CSV Upload (Bulk Student/Faculty Registration)**
```
POST /auth/csv-upload
Headers: { Authorization: "Bearer <token>" }
Body: FormData with CSV file
Response: { message: "Bulk registration successful", count }
```

---

### 👥 STUDENT MANAGEMENT (`/student`)

#### 1. **Get All Approved Students**
```
GET /student/approved
Response: [ { id, regNo, name, branch, semester, email, cgpa, ... } ]
```

#### 2. **Get Pending Students (for HOD/Principal approval)**
```
GET /student/pending?branch=CSE(DS)
Response: [ { id, regNo, name, email, status: "Pending", ... } ]
```

#### 3. **Approve Student**
```
PUT /student/:id/approve
Body: { approvedBy: "hod/principal" }
Response: { message: "Student approved successfully" }
```

#### 4. **Reject Student**
```
PUT /student/:id/reject
Body: { reason: "..." }
Response: { message: "Student rejected" }
```

#### 5. **Update Student Profile**
```
PUT /student/:id/profile
Body: { mobile, dob, gender, parentName, parentPhone, ... }
Response: { message: "Profile updated" }
```

#### 6. **Upload Profile Photo**
```
POST /student/:id/upload-photo
Body: FormData with image
Response: { message: "Photo uploaded", photoUrl }
```

#### 7. **Get Student Grades**
```
GET /student/:id/marks
Response: [ { subject, internalMarks, externalMarks, totalMarks, grade } ]
```

---

### 👨‍🏫 FACULTY MANAGEMENT (`/faculty` & `/staff`)

#### 1. **Get All Faculty**
```
GET /faculty
Response: [ { empId, name, department, role, email, specialization } ]
```

#### 2. **Get Faculty by Department**
```
GET /faculty?department=CSE(DS)
Response: [ faculty members in department ]
```

#### 3. **Add New Faculty**
```
POST /faculty
Headers: { Authorization: "Bearer <token>" }
Body: { name, empId, email, department, role, specialization, password }
Response: { message: "Faculty added successfully" }
```

#### 4. **Update Faculty Details**
```
PUT /faculty/:id
Body: { email, phone, specialization, ... }
Response: { message: "Faculty updated" }
```

#### 5. **Get All Staff**
```
GET /staff
Response: [ { id, name, role, department, email } ]
```

---

### 📚 ACADEMIC MANAGEMENT (`/academic`)

#### **PRINCIPAL LEVEL APIs**

##### 1. **Get Department Summary**
```
GET /academic/departments-summary
Response: [
  {
    name: "CSE(DS)",
    hod: "Dr. Sharma",
    totalFaculties: 15,
    totalTAs: 3,
    totalStudents: 180
  }
]
```

##### 2. **Get Global Notices**
```
GET /academic/notices/global
Response: [ { title, description, fileUrl, publishedBy, date } ]
```

##### 3. **Create Global Notice**
```
POST /academic/notices/global/create
Headers: { Authorization: "Bearer <token>" }
Body: { title, description, category, audience }
Files: pdfFile (optional)
Response: { message: "Notice published successfully" }
```

##### 4. **Delete Notice**
```
DELETE /academic/notices/global/:id
Response: { message: "Notice deleted" }
```

---

#### **HOD LEVEL APIs**

##### 1. **Get Subjects by Branch & Semester**
```
GET /academic/subjects?branch=CSE(DS)&semester=3
Response: [ { subjectCode, subjectName, credits, branch, semester } ]
```

##### 2. **Assign Subject to Faculty**
```
POST /academic/assign-class
Headers: { Authorization: "Bearer <token>" }
Body: { facultyId, subjectId, branch, semester }
Response: { message: "Subject allocated successfully" }
```

##### 3. **Get Department Assignments**
```
GET /academic/department-assignments?branch=CSE(DS)
Response: [
  {
    subject: { subjectCode, subjectName },
    faculty: { name, empId },
    status: "Accepted/Pending"
  }
]
```

##### 4. **Revoke Subject Allocation**
```
DELETE /academic/revoke/:id
Response: { message: "Allocation revoked" }
```

##### 5. **Get Daily Class Status**
```
GET /academic/daily-status?branch=CSE(DS)
Response: [
  {
    semester: 3,
    subjectName: "Data Structures",
    facultyName: "Dr. Sharma",
    time: "10:00 - 11:00",
    status: "Marked/Pending",
    totalStudents: 50,
    presentStudents: 45
  }
]
```

##### 6. **Generate Department Report**
```
GET /academic/department-report?branch=CSE(DS)
Response: {
  totalStudents: 180,
  boysCount: 120,
  girlsCount: 60,
  facultyCount: 15,
  taCount: 3,
  topPerformers: {
    "1": [ { name, regNo, cgpa }, ... ],
    "2": [ ... ]
  }
}
```

##### 7. **Create Department Notice**
```
POST /academic/notices/create
Body: { title, description, targetAudience, department }
Response: { message: "Notice published successfully" }
```

##### 8. **Get Department Notices**
```
GET /academic/notices/department?branch=CSE(DS)
Response: [ notices ]
```

##### 9. **Delete Department Notice**
```
DELETE /academic/notices/:id
Response: { message: "Notice deleted" }
```

---

#### **FACULTY LEVEL APIs**

##### 1. **Get My Assignments (Faculty)**
```
GET /academic/my-assignments
Headers: { Authorization: "Bearer <token>" }
Response: [
  {
    subject: { subjectName, subjectCode },
    branch: "CSE(DS)",
    semester: 3,
    status: "Accepted/Pending",
    totalStudents: 60
  }
]
```

##### 2. **Respond to Assignment (Accept/Reject)**
```
PUT /academic/allocation-response/:id
Body: { response: "Accepted" / "Rejected" }
Response: { message: "Subject accepted/rejected successfully" }
```

##### 3. **Get My Students (Faculty's Enrolled Students)**
```
GET /academic/my-students
Response: [
  {
    id, regNo, name, branch, semester, email, phone,
    cgpa, profilePhoto,
    attendance: "85%",
    overallAttendance: "88%",
    assignedSubjects: "DSA, Algorithms"
  }
]
```

##### 4. **Get My Attendance Classes (For Marking Attendance)**
```
GET /academic/my-attendance-classes
Response: [
  {
    id, branch, semester,
    subjectName: "Data Structures",
    subjectCode: "CS201",
    label: "Data Structures (CSE(DS) - Sem 3)"
  }
]
```

##### 5. **Get Students for Attendance Marking**
```
GET /academic/class-students-attendance?branch=CSE(DS)&semester=3
Response: [ { regNo, name, _id } ]
```

##### 6. **Get Faculty Assignments (Used by HOD)**
```
GET /academic/faculty-assignments/:facultyId
Response: [ { subject, status, branch, semester } ]
```

---

#### **STUDENT LEVEL APIs**

##### 1. **Get Student Syllabus**
```
GET /academic/student-syllabus?branch=CSE(DS)&semester=3
Response: [
  {
    subject: { subjectCode, subjectName, credits },
    faculty: { name, email }
  }
]
```

---

#### **TIMETABLE & CLASH MANAGEMENT**

##### 1. **Get Full Weekly Timetable**
```
GET /academic/timetable?branch=CSE(DS)&semester=3
Response: [
  {
    day: "Monday",
    startTime: "10:00",
    endTime: "11:00",
    subject: { subjectName, subjectCode },
    faculty: { name, empId },
    type: "Theory/Lab"
  }
]
```

##### 2. **Get Today's Classes**
```
GET /academic/timetable/today?branch=CSE(DS)
Response: [ today's scheduled classes ]
```

##### 3. **Get Student Timetable**
```
GET /academic/timetable/student
Headers: { Authorization: "Bearer <token>" }
Response: [ student's branch & semester timetable ]
```

##### 4. **Report Timetable Clash**
```
POST /academic/timetable/clash
Body: { timeTableId, reason: "Faculty has another class" }
Response: { message: "Clash reported" }
```

##### 5. **Get Pending Clash Reports**
```
GET /academic/timetable/clashes?branch=CSE(DS)
Response: [ { timeTableId, reportedBy, reason, status } ]
```

---

#### **STUDENT PROFILE MANAGEMENT**

##### 1. **Get Student Marks**
```
GET /academic/student-marks/:studentId
Response: [ { subject, internalMarks, externalMarks, totalMarks } ]
```

##### 2. **Update Medical Leave**
```
PUT /academic/update-medical/:studentId
Body: { medicalLeave: 10 }  // 0-15% allowed
Response: { message: "Medical leave approved successfully" }
```

---

### 📝 ATTENDANCE ENDPOINTS (`/attendance`)

#### 1. **Mark Attendance**
```
POST /attendance/mark
Headers: { Authorization: "Bearer <token>" }
Body: {
  subject, branch, semester, date,
  students: [ { regNo, status: "Present/Absent" } ]
}
Response: { message: "Attendance marked successfully" }
```

#### 2. **Get Student Attendance**
```
GET /attendance/student/:studentId
Response: [
  { subject, date, status, semester }
]
```

#### 3. **Get Class Attendance Report**
```
GET /attendance/report?subject=DSA&branch=CSE(DS)&semester=3
Response: [
  { regNo, name, totalClasses, presentClasses, percentage }
]
```

#### 4. **Get Attendance by Date**
```
GET /attendance/date?date=2024-01-15&branch=CSE(DS)
Response: [ attendance records ]
```

---

### 📊 MARKS MANAGEMENT (`/marks`)

#### 1. **Add Student Marks**
```
POST /marks/add
Headers: { Authorization: "Bearer <token>" }
Body: {
  student, subject, internalMarks, externalMarks, semester
}
Response: { message: "Marks added successfully", totalMarks }
```

#### 2. **Update Marks**
```
PUT /marks/:id
Body: { internalMarks, externalMarks }
Response: { message: "Marks updated", totalMarks, grade }
```

#### 3. **Get Student Marks**
```
GET /marks/student/:studentId
Response: [ { subject, internalMarks, externalMarks, totalMarks, grade } ]
```

#### 4. **Get Class Marks Report**
```
GET /marks/class?branch=CSE(DS)&semester=3&subject=DSA
Response: [ { regNo, name, marks, grade } ]
```

#### 5. **Calculate CGPA**
```
GET /marks/cgpa/:studentId
Response: { cgpa: 7.85, semesterWise: { 1: 8.2, 2: 7.5, ... } }
```

---

### 📚 ASSIGNMENTS (`/assignments`)

#### 1. **Create Assignment**
```
POST /assignments/create
Headers: { Authorization: "Bearer <token>" }
Body: {
  title, description, subject, dueDate, branch, semester
}
Response: { message: "Assignment created", assignmentId }
```

#### 2. **Get Assignments for Subject**
```
GET /assignments?subject=DSA&branch=CSE(DS)&semester=3
Response: [ { title, description, dueDate, uploadedBy } ]
```

#### 3. **Submit Assignment**
```
POST /assignments/:assignmentId/submit
Headers: { Authorization: "Bearer <token>" }
Body: FormData with submission file
Response: { message: "Assignment submitted successfully" }
```

#### 4. **Get Submissions**
```
GET /assignments/:assignmentId/submissions
Response: [
  { student: { name, regNo }, submissionFile, submittedDate, grade }
]
```

#### 5. **Grade Submission**
```
PUT /assignments/:assignmentId/grade/:submissionId
Body: { grade, feedback }
Response: { message: "Graded successfully" }
```

---

### 🏨 HOSTEL MANAGEMENT (`/hostel`)

#### 1. **Get My Hostel Status (Student)**
```
GET /hostel/my-status
Headers: { Authorization: "Bearer <token>" }
Response: {
  status: "Hosteller/Non-Hosteller",
  details: { hostelName, roomNumber, floor, capacity }
}
```

#### 2. **Apply for Hostel**
```
POST /hostel/apply
Headers: { Authorization: "Bearer <token>" }
Body: { hostelName, preferences }
Response: { message: "Application submitted", applicationId }
```

#### 3. **Get Hostel Applications (Admin)**
```
GET /hostel/applications?status=Pending
Response: [ { student, hostelName, status, requestDate } ]
```

#### 4. **Approve Hostel Application**
```
PUT /hostel/applications/:id/approve
Body: { roomId }
Response: { message: "Approved successfully" }
```

#### 5. **Get Available Rooms**
```
GET /hostel/rooms/available?hostelName=Hall1
Response: [ { roomNumber, floor, capacity, available } ]
```

#### 6. **Get Hostel Complaints (Student)**
```
GET /hostel/complaints/my
Headers: { Authorization: "Bearer <token>" }
Response: [ { category, description, status, resolvedDate } ]
```

#### 7. **Lodge Complaint**
```
POST /hostel/complaints
Headers: { Authorization: "Bearer <token>" }
Body: { category, description }
Response: { message: "Complaint lodged", complaintId }
```

#### 8. **Get All Complaints (Admin)**
```
GET /hostel/complaints?status=Pending
Response: [ complaints ]
```

#### 9. **Resolve Complaint**
```
PUT /hostel/complaints/:id/resolve
Body: { resolution, resolvedBy }
Response: { message: "Complaint resolved" }
```

#### 10. **Get Mess Menu**
```
GET /hostel/mess-menu
Response: {
  Monday: { breakfast, lunch, dinner },
  Tuesday: { ... }
}
```

#### 11. **Get Hostel Bills**
```
GET /hostel/bills
Headers: { Authorization: "Bearer <token>" }
Response: [ { hostelName, month, amount, paid, dueDate } ]
```

#### 12. **Pay Hostel Bill**
```
POST /hostel/bills/:id/pay
Body: { paymentProof }
Response: { message: "Payment recorded successfully" }
```

---

### 📖 LIBRARY MANAGEMENT (`/library`)

#### 1. **Get Available Books**
```
GET /library/books?search=Algorithm&category=CSE
Response: [ { title, author, isbn, copies, available } ]
```

#### 2. **Issue Book (Student)**
```
POST /library/issue
Headers: { Authorization: "Bearer <token>" }
Body: { bookId }
Response: { message: "Book issued", dueDate }
```

#### 3. **Get My Issued Books (Student)**
```
GET /library/my-books
Headers: { Authorization: "Bearer <token>" }
Response: [ { title, issuedDate, dueDate, status } ]
```

#### 4. **Return Book**
```
POST /library/return/:issueId
Headers: { Authorization: "Bearer <token>" }
Response: { message: "Book returned successfully" }
```

#### 5. **Renew Book**
```
PUT /library/renew/:issueId
Response: { message: "Book renewed", newDueDate }
```

#### 6. **Add New Book (Librarian)**
```
POST /library/add-book
Headers: { Authorization: "Bearer <token>" }
Body: { title, author, isbn, category, copies }
Response: { message: "Book added successfully", bookId }
```

#### 7. **Get Library Statistics**
```
GET /library/statistics
Response: {
  totalBooks: 5000,
  availableBooks: 3200,
  issuedBooks: 1800,
  registeredStudents: 1500
}
```

---

### 🏥 LEAVE MANAGEMENT (`/leave`)

#### 1. **Apply for Leave**
```
POST /leave/apply
Headers: { Authorization: "Bearer <token>" }
Body: {
  leaveType: "Medical/Casual/Emergency",
  startDate, endDate, reason
}
Response: { message: "Leave request submitted", leaveId }
```

#### 2. **Get My Leave Requests (Student)**
```
GET /leave/my-requests
Headers: { Authorization: "Bearer <token>" }
Response: [ { type, startDate, endDate, status, approvedBy } ]
```

#### 3. **Get Pending Leave Requests (HOD)**
```
GET /leave/pending?branch=CSE(DS)
Response: [ { student, type, startDate, endDate, reason } ]
```

#### 4. **Approve Leave**
```
PUT /leave/:id/approve
Body: { remark }
Response: { message: "Leave approved" }
```

#### 5. **Reject Leave**
```
PUT /leave/:id/reject
Body: { reason }
Response: { message: "Leave rejected" }
```

---

### 💰 FINANCE MANAGEMENT (`/finance`)

#### 1. **Get Student Fees**
```
GET /finance/fees/:studentId
Response: [
  { feeType, amount, dueDate, paid, semester }
]
```

#### 2. **Record Payment**
```
POST /finance/payment
Body: { studentId, amount, paymentMethod, reference }
Response: { message: "Payment recorded", receipt }
```

#### 3. **Get Fee Report**
```
GET /finance/report?branch=CSE(DS)&semester=3
Response: [
  { regNo, name, totalFees, paid, pending }
]
```

#### 4. **Generate Bill**
```
POST /finance/generate-bill
Body: { studentId, feeType, amount, description }
Response: { billId, pdf }
```

---

### 📋 GRIEVANCE MANAGEMENT (`/grievance`)

#### 1. **Lodge Grievance**
```
POST /grievance/lodge
Headers: { Authorization: "Bearer <token>" }
Body: {
  type, description, priority: "Low/Medium/High",
  attachments
}
Response: { message: "Grievance lodged", grievanceId }
```

#### 2. **Get My Grievances (Student)**
```
GET /grievance/my
Headers: { Authorization: "Bearer <token>" }
Response: [ { type, status, lodgedDate, resolvedDate } ]
```

#### 3. **Get All Grievances (Admin)**
```
GET /grievance/all?priority=High&status=Pending
Response: [ grievances ]
```

#### 4. **Update Grievance Status**
```
PUT /grievance/:id/update
Body: { status, resolution }
Response: { message: "Grievance updated" }
```

---

### 🎫 QUERY & FEEDBACK (`/query`)

#### 1. **Submit Query**
```
POST /query/submit
Headers: { Authorization: "Bearer <token>" }
Body: { category, query, attachments }
Response: { message: "Query submitted", queryId }
```

#### 2. **Get My Queries (Student)**
```
GET /query/my
Headers: { Authorization: "Bearer <token>" }
Response: [ { category, query, response, respondedDate } ]
```

#### 3. **Get All Queries (Admin)**
```
GET /query/all?status=Pending
Response: [ queries ]
```

#### 4. **Respond to Query**
```
PUT /query/:id/respond
Body: { response }
Response: { message: "Response submitted" }
```

---

### 📰 NOTICES (`/notice`)

#### 1. **Get All Notices**
```
GET /notice?category=Academic&audience=Students
Response: [ { title, description, fileUrl, date } ]
```

#### 2. **Create Notice**
```
POST /notice/create
Headers: { Authorization: "Bearer <token>" }
Body: { title, description, category, audience }
Files: PDF optional
Response: { message: "Notice published", noticeId }
```

#### 3. **Delete Notice**
```
DELETE /notice/:id
Response: { message: "Notice deleted" }
```

---

### 🎓 PRINCIPAL ENDPOINTS (`/principal`)

#### 1. **Get System Overview**
```
GET /principal/overview
Response: {
  totalStudents: 3000,
  totalFaculty: 200,
  departments: 7,
  hostels: 3
}
```

#### 2. **Get Pending Approvals**
```
GET /principal/pending-approvals
Response: {
  students: 50,
  leave: 25,
  grievances: 10
}
```

#### 3. **Set Global Policy**
```
POST /principal/policy
Body: { policyType, content, effectiveDate }
Response: { message: "Policy set successfully" }
```

---

### 📄 CMS & CONTENT (`/cms`)

#### 1. **Get Page Content**
```
GET /cms/page/:pageTitle
Response: { title, content, createdAt, updatedAt }
```

#### 2. **Update Page Content**
```
PUT /cms/page/:pageTitle
Headers: { Authorization: "Bearer <token>" }
Body: { content, updatedBy }
Response: { message: "Content updated" }
```

---

## 🔒 Authentication & Authorization

### Middleware: `auth.js`

**Roles Defined:**
- `student` - Regular student access
- `faculty` - Faculty/Teacher access
- `hod` - Head of Department access
- `academic_incharge` - Academic coordinator access
- `principal` - Principal access
- `library` - Librarian access
- `hostel` - Hostel administrator access

**Token Structure:**
```javascript
{
  id: "userId",
  email: "user@email.com",
  role: "student/faculty/hod/...",
  name: "User Name"
}
```

**Protected Route Pattern:**
```
router.get('/endpoint', verifyToken, async (req, res) => {
  // req.user contains decoded token
  // Access: req.user.id, req.user.role
});
```

---

## 🗂️ File Upload Configuration

### Cloudinary Middleware: `cloudinaryConfig.js`

**Upload Types:**

1. **Profile Photos**
   - Folder: `gec_sheohar/profiles`
   - Max Size: 5MB
   - Formats: jpg, png, jpeg

2. **Study Materials**
   - Folder: `gec_sheohar/materials`
   - Formats: pdf, doc, docx, ppt

3. **Notice PDFs**
   - Folder: `gec_sheohar/notices`
   - Formats: pdf only

4. **Assignment Submissions**
   - Folder: `gec_sheohar/assignments`
   - All document formats accepted

---

## 📊 Data Flow Examples

### Student Registration & Approval Flow
```
Student Registers → Database (isApproved: false)
  ↓
HOD/Principal Reviews → Pending approval endpoint
  ↓
Approve → isApproved: true (can login)
  ↓
Student Login → Dashboard Access
```

### Faculty Assignment Flow
```
HOD Assigns Subject to Faculty → SubjectAllocation (status: Pending)
  ↓
Faculty Reviews → Endpoint: /allocation-response
  ↓
Faculty Accepts → status: Accepted
  ↓
Faculty Can Mark Attendance & Grades
```

### Attendance Marking Flow
```
Faculty Selects Class → /my-attendance-classes
  ↓
Gets Students List → /class-students-attendance
  ↓
Marks Attendance → /attendance/mark
  ↓
Stored in Database with Date
  ↓
Visible in Student Dashboard & Reports
```

---

## 🚀 Quick Start for AI Agent

When assigning tasks to an AI agent, reference:

1. **For Frontend Changes**: Mention the component/page file path
2. **For Backend Changes**: Mention the route file + endpoint path
3. **For Database**: Reference the model name
4. **For APIs**: Use endpoint path (e.g., `/academic/my-students`)

### Example Commands for AI Agent:
```
"Update the StudentDashboard component to show attendance percentage"
→ File: gec-frontend/src/dashboards/student/StudentDashboard.jsx

"Add a new API to get student's hostel bill status"
→ File: gec-backend/routes/hostel.js
→ Endpoint: GET /hostel/bills/:studentId

"Fix the TimeTable clash reporting"
→ Route: gec-backend/routes/academic.js
→ Endpoint: POST /academic/timetable/clash
```

---

## 📞 Support & Troubleshooting

**Common Issues:**
- Token expired → Relogin required
- 401 Unauthorized → Missing/invalid token
- 403 Forbidden → Insufficient permissions
- 404 Not Found → Endpoint/resource doesn't exist
- 500 Server Error → Check backend logs

---

**Last Updated:** May 2026
**Project:** GEC Sheohar College Management System

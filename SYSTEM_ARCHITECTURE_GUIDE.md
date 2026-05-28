# GEC Sheohar - System Architecture & Data Flow

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT SIDE (React Frontend)                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ Browser (Chrome, Firefox, Safari, etc.)                            │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                       │
│         ┌──────────────────────────┼──────────────────────────┐           │
│         ▼                          ▼                          ▼           │
│  ┌─────────────────┐      ┌─────────────────┐      ┌──────────────────┐  │
│  │   Login Page    │      │  Role-based     │      │  Public Pages    │  │
│  │  (All Users)    │      │  Dashboards     │      │  (Home, Notices, │  │
│  └────────┬────────┘      │   (7 roles)     │      │   Contact, etc)  │  │
│           │               └────────┬────────┘      └──────────────────┘  │
│           │                        │                                      │
│           └────────────┬───────────┴────────────────┬────────────────┘   │
│                        │                            │                     │
│              ┌─────────▼──────────┐      ┌──────────▼────────────┐       │
│              │ AuthContext.jsx    │      │ ProtectedRoute.jsx   │       │
│              │ (Stores: token,    │      │ (Checks token &      │       │
│              │  user, role)       │      │  role for access)    │       │
│              └──────────┬─────────┘      └──────────┬───────────┘       │
│                         │                           │                    │
│         ┌───────────────┴──────────────┬────────────┘                   │
│         │                              │                                │
│         ▼                              ▼                                │
│  ┌───────────────────────────────────────────────────────────────┐    │
│  │          HTTP Requests with JWT Token in Headers            │    │
│  │  Authorization: Bearer <token>                              │    │
│  └───────────────────────────────────────────────────────────────┘    │
│         │                                                              │
└─────────┼──────────────────────────────────────────────────────────────┘
          │
          │ (REST API Calls)
          │ JSON Request/Response
          │
┌─────────▼──────────────────────────────────────────────────────────────────┐
│                       SERVER SIDE (Node.js Backend)                        │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │  Express.js Server (localhost:5000)                                 │ │
│  │  • Handles HTTP requests                                            │ │
│  │  • Routes requests to appropriate handlers                          │ │
│  │  • Returns JSON responses                                           │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                                    │                                      │
│         ┌──────────────────────────┼──────────────────────────┐           │
│         ▼                          ▼                          ▼           │
│  ┌─────────────────┐      ┌─────────────────┐      ┌──────────────────┐ │
│  │  Middleware     │      │  Route Handlers │      │  Controllers     │ │
│  │ • auth.js       │      │ (17 files)      │      │ (Business Logic) │ │
│  │ • cloudinary    │      │                 │      │                  │ │
│  │ • JWT verify    │      │ /academic       │      │ • Validate       │ │
│  │ • Role check    │      │ /attendance     │      │ • Transform data │ │
│  └────────┬────────┘      │ /marks          │      │ • Query DB       │ │
│           │               │ /hostel         │      │                  │ │
│           │               │ /library        │      │ • Handle errors  │ │
│           │               │ /student        │      │                  │ │
│           │               │ /leave          │      │ • Send response  │ │
│           │               │ /finance        │      └──────────────────┘ │
│           │               │ ... (17 total)  │             │              │
│           │               └────────┬────────┘             │              │
│           │                        │                      │              │
│           └────────────┬───────────┴──────────────────────┘             │
│                        │                                                │
│              ┌─────────▼──────────────────────┐                        │
│              │    Database Models (MongoDB)   │                        │
│              │  • Student.js                  │                        │
│              │  • Faculty.js                  │                        │
│              │  • Subject.js                  │                        │
│              │  • Attendance.js               │                        │
│              │  • Marks.js                    │                        │
│              │  • Hostel*.js                  │                        │
│              │  • Library.js                  │                        │
│              │  • Notice.js                   │                        │
│              │  • ... (25 total models)       │                        │
│              └────────────┬────────────────────┘                       │
│                           │                                            │
└───────────────────────────┼────────────────────────────────────────────┘
                            │
        ┌───────────────────┴────────────────────┐
        │                                        │
        ▼                                        ▼
┌──────────────────────┐              ┌─────────────────────────┐
│   MongoDB Database   │              │  Cloudinary Storage     │
│  (Data Persistence)  │              │  (File Storage)         │
│                      │              │                         │
│ Collections:         │              │ • Profile Photos        │
│ • students           │              │ • PDFs                  │
│ • faculty            │              │ • Documents             │
│ • subjects           │              │ • Study Materials       │
│ • attendance         │              │                         │
│ • marks              │              │ URL: https://res...     │
│ • hostels            │              │ (Publicly accessible)   │
│ • notices            │              │                         │
│ • ... (25 collections)             │                         │
└──────────────────────┘              └─────────────────────────┘
```

---

## 🔄 Data Flow Diagrams

### 1. User Registration & Login Flow

```
┌──────────────────┐
│ User Opens App   │
└────────┬─────────┘
         │
         ▼
    ┌────────────────┐
    │ Login Page     │
    │ (No Token)     │
    └────────┬───────┘
             │
             ▼
    ┌──────────────────────────┐
    │ Enter Email & Password   │
    └────────┬─────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ API: POST /auth/login                │
    │ Body: { email, password }            │
    └────────┬─────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ Server: Verify Email & Password      │
    │ • Hash password comparison           │
    │ • Check user role                    │
    └────────┬─────────────────────────────┘
             │
    ┌────────┴──────────────┐
    │                       │
    ▼ (Success)            ▼ (Failure)
┌──────────────────────┐   ┌─────────────────┐
│ Generate JWT Token   │   │ Return Error    │
│ • User ID            │   │ (401 Invalid)   │
│ • Email              │   └─────────────────┘
│ • Role               │
│ • Exp time           │
└────────┬─────────────┘
         │
         ▼
    ┌──────────────────────────┐
    │ Return Token to Frontend │
    │ { token, user {...} }    │
    └────────┬─────────────────┘
             │
             ▼
    ┌──────────────────────────┐
    │ Store in AuthContext     │
    │ (localStorage also)      │
    └────────┬─────────────────┘
             │
             ▼
    ┌──────────────────────────┐
    │ Redirect to Dashboard    │
    │ (Based on user role)     │
    └──────────────────────────┘
```

### 2. Faculty Marks Attendance Flow

```
┌────────────────────────────────────────┐
│ Faculty logs in                        │
│ GET /academic/my-attendance-classes    │
└────────┬─────────────────────────────┘
         │ (Fetch list of classes)
         ▼
    ┌────────────────────────────┐
    │ Frontend: Show Dropdown    │
    │ of all assigned subjects   │
    └────────┬───────────────────┘
             │ (Faculty selects a class)
             ▼
    ┌────────────────────────────────────┐
    │ API: GET /academic/                │
    │ class-students-attendance          │
    │ Params: branch, semester           │
    └────────┬───────────────────────────┘
             │ (Get all students in that class)
             ▼
    ┌────────────────────────────┐
    │ Display Student List       │
    │ With checkboxes            │
    │ (Present/Absent toggle)    │
    └────────┬───────────────────┘
             │ (Faculty marks attendance)
             ▼
    ┌───────────────────────────────────┐
    │ API: POST /attendance/mark        │
    │ Body: {                           │
    │   subject, branch, semester,      │
    │   date, students: [...]           │
    │ }                                 │
    └────────┬────────────────────────┘
             │ (Validate & save to DB)
             ▼
    ┌────────────────────────────┐
    │ Create Attendance Records  │
    │ in Database               │
    │ (One per student)         │
    └────────┬───────────────────┘
             │
             ▼
    ┌────────────────────────────┐
    │ Success Message            │
    │ "Attendance Marked"        │
    └──────────────────────────┘
             │
             ▼
    ┌────────────────────────────┐
    │ Students can now see       │
    │ updated attendance on      │
    │ their dashboard            │
    │ GET /marks/student/:id     │
    └────────────────────────────┘
```

### 3. Hostel Application & Room Allocation Flow

```
┌────────────────────────────────┐
│ Student Portal                 │
│ (Hostel Section)               │
└────────┬───────────────────────┘
         │
         ▼
    ┌────────────────────────┐
    │ Check Status:          │
    │ GET /hostel/my-status  │
    └────────┬───────────────┘
             │
    ┌────────┴──────────────────────────┐
    │                                   │
    ▼ (Non-Hosteller)         ▼ (Already Hosteller)
┌──────────────────────┐    ┌──────────────────┐
│ Show Apply Button    │    │ Show Room Details│
└────────┬─────────────┘    └──────────────────┘
         │
         ▼
    ┌──────────────────────────────┐
    │ API: POST /hostel/apply      │
    │ Body: { hostelName, prefs }  │
    └────────┬─────────────────────┘
             │ (Save to Database)
             ▼
    ┌──────────────────────────────┐
    │ Application Status: Pending  │
    │ (HostelApplication DB entry) │
    └────────┬─────────────────────┘
             │
             ▼ (HOD/Hostel Admin reviews)
    ┌──────────────────────────────┐
    │ Hostel Admin Dashboard       │
    │ GET /hostel/applications     │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ Check Available Rooms        │
    │ GET /hostel/rooms/available  │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ API: PUT /hostel/            │
    │ applications/:id/approve     │
    │ Body: { roomId }             │
    └────────┬─────────────────────┘
             │ (Assign student to room)
             ▼
    ┌──────────────────────────────┐
    │ Update Student.roomId        │
    │ in Database                  │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ Student sees on next check:  │
    │ GET /hostel/my-status        │
    │ Response: {                  │
    │   status: "Hosteller",       │
    │   hostelName, roomNumber,    │
    │   floor, capacity            │
    │ }                            │
    └──────────────────────────────┘
```

### 4. Subject Allocation & Faculty Response Flow

```
┌────────────────────────────────┐
│ HOD Dashboard                  │
│ Subject Management Section     │
└────────┬───────────────────────┘
         │
         ▼
    ┌──────────────────────────────┐
    │ List All Subjects            │
    │ GET /academic/subjects       │
    │ Params: branch, semester     │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ HOD selects Faculty &        │
    │ Subject to assign            │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ API: POST /academic/assign-class     │
    │ Body: {                              │
    │   facultyId, subjectId,              │
    │   branch, semester                   │
    │ }                                    │
    └────────┬─────────────────────────────┘
             │ (Check if already allocated)
             ▼
    ┌──────────────────────────────┐
    │ Create SubjectAllocation     │
    │ status: "Pending"            │
    │ (Awaiting faculty response)  │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ Faculty gets notification    │
    │ In their dashboard           │
    │ GET /academic/my-assignments │
    └────────┬─────────────────────┘
             │ (Faculty sees pending allocation)
             ▼
    ┌──────────────────────────────┐
    │ Faculty chooses:             │
    │ Accept or Reject             │
    └────────┬────────────────────┘
             │
    ┌────────┴───────────────────────┐
    │                                │
    ▼ (Accept)            ▼ (Reject)
┌──────────────────────┐  ┌──────────────────┐
│ API: PUT /academic/  │  │ API: PUT /...    │
│ allocation-response  │  │ allocation-resp  │
│ Body: {              │  │ Body: {          │
│  response: "Accepted"│  │  response: "Rejected"
│ }                    │  │ }                │
└────────┬─────────────┘  └────────┬─────────┘
         │                         │
         ▼                         ▼
    ┌─────────────────┐    ┌───────────────────┐
    │ Status: Accepted│    │ Status: Rejected  │
    │ Faculty can now:│    │ Available for     │
    │ • Mark Attendance│   │ reassignment      │
    │ • Give Grades  │    └───────────────────┘
    │ • See Students │
    └─────────────────┘
```

---

## 📋 User Roles & Their Permissions

```
┌─────────────┬──────────────────┬──────────────────┬──────────────────┐
│ Role        │ Can View         │ Can Create       │ Can Approve      │
├─────────────┼──────────────────┼──────────────────┼──────────────────┤
│ Student     │ • Own profile    │ • Apply for      │ • N/A            │
│             │ • Courses        │   leave          │                  │
│             │ • Marks          │ • Submit assign. │                  │
│             │ • Attendance     │ • Lodge complain │                  │
│             │ • Hostel status  │   • Request      │                  │
│             │                  │   library books  │                  │
├─────────────┼──────────────────┼──────────────────┼──────────────────┤
│ Faculty     │ • My assignments │ • Mark attendance│ • N/A            │
│             │ • My students    │ • Add marks      │                  │
│             │ • Attendance     │ • Create         │                  │
│             │   records        │   assignments    │                  │
│             │ • Marks          │                  │                  │
├─────────────┼──────────────────┼──────────────────┼──────────────────┤
│ HOD         │ • All students   │ • Allocate       │ • Student        │
│             │ • Faculty        │   subjects       │   approvals      │
│             │ • Departments    │ • Create notices │ • Leave requests │
│             │ • Attendance     │ • Department     │                  │
│             │ • Daily status   │   reports        │                  │
├─────────────┼──────────────────┼──────────────────┼──────────────────┤
│ Principal   │ • Everything     │ • Global notices │ • Everything     │
│             │                  │ • Policies       │                  │
│             │                  │ • Reports        │                  │
├─────────────┼──────────────────┼──────────────────┼──────────────────┤
│ Librarian   │ • All books      │ • Add new books  │ • Issue/Return   │
│             │ • Library access │ • Create notices │ • Book approvals │
│             │ • Transactions   │                  │                  │
├─────────────┼──────────────────┼──────────────────┼──────────────────┤
│ Hostel Admin│ • All hostels    │ • Create notices │ • Room allocation│
│             │ • Rooms          │ • Rooms/Bills    │ • Complaints     │
│             │ • Applications   │                  │ • Applications   │
│             │ • Bills          │                  │                  │
└─────────────┴──────────────────┴──────────────────┴──────────────────┘
```

---

## 🔐 Authentication Security Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. USER SUBMITS CREDENTIALS                                     │
│    Email: user@college.com, Password: password123               │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. SERVER RECEIVES REQUEST                                      │
│    POST /auth/login { email, password }                         │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. FIND USER IN DATABASE                                        │
│    Query Student/Faculty collection by email                    │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. HASH PASSWORD VERIFICATION                                   │
│    • Password provided: password123                             │
│    • Hash stored in DB: $2a$10$abc123xyz...                     │
│    • Compare using bcrypt.compare()                             │
└──────────┬──────────────────────────┬──────────────────────────┘
           │ (Match)                  │ (No Match)
           ▼                          ▼
    ┌──────────────────┐       ┌──────────────────┐
    │ Continue to 5    │       │ Return 401 Error │
    └──────────────────┘       └──────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. CREATE JWT TOKEN                                             │
│    Header: { alg: "HS256", typ: "JWT" }                        │
│    Payload: {                                                   │
│      id: "user_id",                                             │
│      email: "user@college.com",                                 │
│      role: "student",                                           │
│      iat: 1234567890,                                           │
│      exp: 1234571490  (expires in 1 hour)                       │
│    }                                                            │
│    Signature: HMAC-SHA256(header.payload, SECRET_KEY)           │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. SEND TOKEN TO FRONTEND                                       │
│    Response: {                                                  │
│      token: "eyJhbGciOiJIUzI1NiIsInR5...",                      │
│      user: { id, name, email, role, branch }                    │
│    }                                                            │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 7. FRONTEND STORES TOKEN                                        │
│    • localStorage: user_token = "eyJ..."                        │
│    • AuthContext state                                          │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 8. SUBSEQUENT REQUESTS INCLUDE TOKEN                            │
│    Headers: {                                                   │
│      "Authorization": "Bearer eyJ..."                           │
│    }                                                            │
│    GET /academic/my-students                                    │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 9. MIDDLEWARE: verifyToken()                                    │
│    • Extract token from header                                  │
│    • Decode JWT signature                                       │
│    • Check if expired                                           │
│    • Attach user to req.user                                    │
└──────────┬──────────────────────────┬──────────────────────────┘
           │ (Valid)                  │ (Invalid/Expired)
           ▼                          ▼
    ┌──────────────────┐       ┌──────────────────┐
    │ Continue to      │       │ Return 401       │
    │ Route handler    │       │ Unauthorized     │
    └──────────────────┘       │ Redirect to login│
           │                   └──────────────────┘
           ▼
┌─────────────────────────────────────────────────────────────────┐
│ 10. ROLE-BASED ACCESS CONTROL                                   │
│     • Check req.user.role                                       │
│     • Verify role has permission for endpoint                   │
│     • If not authorized: 403 Forbidden                          │
└─────────────┬───────────────────────────────────────────────────┘
              │ (Authorized)
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 11. EXECUTE REQUEST & RETURN DATA                               │
│     Query database, process data, send response                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Database Schema Relationships

```
STUDENT
  ├─► Faculty (Many to Many via SubjectAllocation)
  ├─► Subject (Many to Many via Marks, Attendance)
  ├─► HostelRoom (One to One - student.roomId)
  ├─► LeaveRequest (One to Many)
  ├─► Marks (One to Many)
  ├─► Attendance (One to Many)
  ├─► Assignment Submission (One to Many)
  ├─► Complaint (One to Many)
  ├─► Query (One to Many)
  └─► Grievance (One to Many)

FACULTY
  ├─► Department (Many to One)
  ├─► Subject (Many to Many via SubjectAllocation)
  ├─► Student (Many to Many via SubjectAllocation)
  └─► TimeTable (One to Many)

SUBJECT
  ├─► Faculty (Many to Many via SubjectAllocation)
  ├─► Student (Many to Many via Marks, Attendance)
  ├─► TimeTable (One to Many)
  ├─► Assignment (One to Many)
  └─► Marks (One to Many)

HOSTEL
  ├─► HostelRoom (One to Many)
  ├─► HostelApplication (One to Many)
  ├─► Student (via HostelApplication)
  └─► HostelBill (One to Many)

LIBRARY
  ├─► Book (One to Many)
  └─► Student (Many to Many via Book Issues)

TIMESHEET
  ├─► Faculty (Many to One)
  ├─► Subject (Many to One)
  └─► Attendance (One to Many)
```

---

## 🔌 API Request/Response Format

### Standard Success Response (200/201)
```javascript
{
  message: "Operation successful",
  data: { /* actual data */ },
  status: 200
}
```

### Standard Error Response (400/401/403/404/500)
```javascript
{
  error: "Error message",
  status: 400,
  details: "Additional info if available"
}
```

### Token-Based Request
```
GET /api/academic/my-students HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### File Upload Request
```
POST /api/student/123/upload-photo HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJ...
Content-Type: multipart/form-data

Body:
------boundary123
Content-Disposition: form-data; name="file"; filename="photo.jpg"
Content-Type: image/jpeg

[binary image data]
------boundary123--
```

---

**System Architecture Guide for GEC Sheohar College Management System**

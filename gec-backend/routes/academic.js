const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');

// CLOUDINARY IMPORTS
const { cloudinary } = require('../middleware/cloudinaryConfig');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// NOTICE UPLOAD SETUP (Cloudinary)
const noticeStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'gec_sheohar/notices',
        resource_type: 'raw',
        allowedFormats: ['pdf'],
    }
});
const uploadNotice = multer({ storage: noticeStorage });

// Database Models
const Subject = require('../models/Subject');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Notice = require('../models/Notice');
const TimeTable = require('../models/TimeTable');
const ClashReport = require('../models/ClashReport');
const SubjectAllocation = require('../models/SubjectAllocation');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');

// ============================================================================
// 1. PRINCIPAL LEVEL APIs
// ============================================================================

// Get a summary of all departments for the Principal dashboard
router.get('/departments-summary', async (req, res) => {
    try {
        const departments = ['Civil', 'EE', 'ECE', 'ME', 'CSE(DS)', 'CECA', 'Applied Science'];
        const summary = await Promise.all(departments.map(async (dept) => {
            const staffList = await Faculty.find({ department: dept });
            let hodName = "Not Assigned", facultyCount = 0, taCount = 0;

            staffList.forEach(staff => {
                if (staff.role === 'hod') hodName = staff.name;
                if (staff.role === 'faculty' || staff.role === 'academic_incharge' || staff.additionalRoles.includes('faculty')) facultyCount++;
                if (staff.role === 'technical_assistant') taCount++;
            });

            const escapedDept = dept.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
            const studentCount = await Student.countDocuments({ branch: { $regex: new RegExp(escapedDept, 'i') } });

            return { name: dept, hod: hodName, totalFaculties: facultyCount, totalTAs: taCount, totalStudents: studentCount };
        }));
        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: "Error fetching department summary" });
    }
});

// Get all global notices published by the Principal
router.get('/notices/global', verifyToken, async (req, res) => {
    try {
        const notices = await Notice.find().sort({ date: -1 });
        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch notices" });
    }
});

// Create a new global notice with an optional PDF upload
router.post('/notices/global/create', verifyToken, uploadNotice.single('pdfFile'), async (req, res) => {
    try {
        const { title, description, category, audience } = req.body;
        let fileUrl = null;

        if (req.file) {
            fileUrl = req.file.path; // Cloudinary URL
        }

        const newNotice = new Notice({
            title, description, category, audience, fileUrl,
            publishedBy: req.user.id
        });

        await newNotice.save();
        res.status(201).json({ message: "Notice published successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to publish notice" });
    }
});

// Delete a global notice by ID
router.delete('/notices/global/:id', verifyToken, async (req, res) => {
    try {
        await Notice.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Notice deleted." });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete notice" });
    }
});


// ============================================================================
// 2. HOD LEVEL APIs
// ============================================================================

// Get all subjects filtered by branch and semester
router.get('/subjects', verifyToken, async (req, res) => {
    try {
        const { branch, semester } = req.query;
        let query = {};
        if (branch && branch !== 'All') query.branch = new RegExp(branch.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i');
        if (semester && semester !== 'All') query.semester = parseInt(semester);

        const subjects = await Subject.find(query).sort({ branch: 1, semester: 1 });
        res.status(200).json(subjects);
    } catch (error) {
        res.status(500).json({ message: "Error fetching subjects", error: error.message });
    }
});

// Assign a subject to a faculty member
// Assign a subject to a faculty member AND map them to the TimeTable
router.post('/assign-class', verifyToken, async (req, res) => {
    try {
        const { facultyId, subjectId, branch, semester } = req.body;
        
        // 1. Check if allocation already exists
        const existingAllocation = await SubjectAllocation.findOne({ subject: subjectId, branch, semester });
        if (existingAllocation) return res.status(400).json({ message: "This subject is already allocated." });
        const newAllocation = new SubjectAllocation({
            faculty: facultyId, subject: subjectId, branch, semester,
            assignedByHod: req.user.id, status: 'Pending'
        });
        await newAllocation.save();
        const updatedSlots = await TimeTable.updateMany(
            { 
                department: branch,
                semester: semester,
                subjectId: subjectId 
            },
            { $set: { faculty: facultyId } }
        );

        res.status(201).json({ 
            message: "Subject allocated successfully!", 
            timeTableSlotsUpdated: updatedSlots.modifiedCount 
        });
    } catch (error) {
        if (error.code === 11000) return res.status(400).json({ message: "This allocation already exists." });
        console.error("Assign Class Error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// Get all subject assignments for a specific department
router.get('/department-assignments', verifyToken, async (req, res) => {
    try {
        const { branch } = req.query;
        const escapedBranch = branch.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
        const allocations = await SubjectAllocation.find({ branch: new RegExp(`^${escapedBranch}$`, 'i') })
            .populate('subject')
            .populate('faculty', 'name empId role')
            .sort({ semester: 1 });
            
        res.status(200).json(allocations);
    } catch (error) {
        res.status(500).json({ message: "Error fetching allocations" });
    }
});

// Revoke or delete a subject assignment
router.delete('/revoke/:id', verifyToken, async (req, res) => {
    try {
        await SubjectAllocation.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Allocation revoked." });
    } catch (error) {
        res.status(500).json({ message: "Error revoking allocation" });
    }
});

// -----------------------------------------------------------------------------
// GET DAILY CLASS STATUS (HOD Tracker): Combines Timetable & Attendance
// -----------------------------------------------------------------------------
router.get('/daily-status', verifyToken, async (req, res) => {
    try {
        const { branch } = req.query;

        // 1. Aaj ka din aur Date nikalein
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const date = new Date();
        const offset = date.getTimezoneOffset() * 60000;
        const localDate = new Date(date.getTime() - offset);

        const todayDay = days[localDate.getDay()];
        const todayDate = localDate.toISOString().split('T')[0];

        // 2. Is department ka aaj ka TimeTable nikalein (Sort by periodId, not startTime)
        const todaysClasses = await TimeTable.find({ department: branch, day: todayDay })
            .populate('subject', 'subjectName subjectCode')
            .populate('faculty', 'name empId email')
            .sort({ periodId: 1 });

        // 3. Har class ke liye check karein ki aaj Attendance lagi hai ya nahi
        const dailyReport = await Promise.all(todaysClasses.map(async (schedule) => {
            const classInfo = {
                _id: schedule._id,
                semester: schedule.semester,
                subjectCode: schedule.subject?.subjectCode || "N/A",
                subjectName: schedule.subject?.subjectName || "N/A",
                facultyName: schedule.faculty?.name || "N/A",
                facultyId: schedule.faculty?.empId || "N/A",
                facultyEmail: schedule.faculty?.email || "N/A",
                roomNumber: schedule.roomNumber || "TBA",  
                periodId: schedule.periodId,              
                remark: schedule.type === 'Lab' ? 'Practical' : 'Theory'
            };

            // DB me check karein ki aaj ki date me is subject ki attendance aayi hai kya
            const attendanceRecords = await Attendance.find({
                subject: classInfo.subjectName,
                semester: String(schedule.semester),
                date: todayDate
            });

            if (attendanceRecords.length > 0) {
                const presentCount = attendanceRecords.filter(r => r.status === 'Present').length;
                classInfo.status = "Marked";
                classInfo.totalStudents = attendanceRecords.length;
                classInfo.presentStudents = presentCount;
            } else {
                classInfo.status = "Pending";
                classInfo.totalStudents = 0;
                classInfo.presentStudents = 0;
            }

            return classInfo;
        }));

        res.status(200).json(dailyReport);
    } catch (error) {
        console.error("Daily Status Error:", error);
        res.status(500).json({ message: "Error fetching daily status" });
    }
});

// Generate a complete report for a department including student and staff counts
router.get('/department-report', verifyToken, async (req, res) => {
    try {
        const branches = req.query.branch.split(',');
        const staffQuery = { $or: [{ department: { $in: branches } }, { secondaryDepartment: { $in: branches } }] };
        const deptStaff = await Faculty.find(staffQuery);
        let facultyCount = 0, taCount = 0;

        deptStaff.forEach(s => {
            if (['faculty', 'hod', 'academic_incharge'].includes(s.role) || (s.additionalRoles && s.additionalRoles.includes('faculty'))) facultyCount++;
            if (s.role === 'technical_assistant') taCount++;
        });

        const students = await Student.find({ branch: { $in: branches }, isApproved: true });
        let boysCount = 0, girlsCount = 0;
        students.forEach(s => {
            if (s.gender && s.gender.toLowerCase() === 'male') boysCount++;
            else if (s.gender && s.gender.toLowerCase() === 'female') girlsCount++;
        });

        const topPerformers = {};
        [1, 2, 3, 4, 5, 6, 7, 8].forEach(sem => {
            const semStudents = students.filter(s => s.semester == sem && s.cgpa > 0);
            semStudents.sort((a, b) => parseFloat(b.cgpa) - parseFloat(a.cgpa));
            if (semStudents.length > 0) topPerformers[sem] = semStudents.slice(0, 3).map(s => ({ name: s.name, regNo: s.regNo, cgpa: s.cgpa }));
        });

        res.status(200).json({ totalStudents: students.length, boysCount, girlsCount, facultyCount, taCount, topPerformers });
    } catch (error) {
        res.status(500).json({ message: "Error generating report" });
    }
});

// Create a new notice specifically for a department
router.post('/notices/create', verifyToken, async (req, res) => {
    try {
        const { title, description, targetAudience, department } = req.body;
        const newNotice = new DepartmentNotice({ title, description, targetAudience, department, postedBy: req.user.id });
        await newNotice.save();
        res.status(201).json({ message: "Notice published successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Error publishing notice" });
    }
});

// Fetch all notices for a specific department
router.get('/notices/department', verifyToken, async (req, res) => {
    try {
        const { branch } = req.query;
        const branchArray = (branch === 'CE' || branch === 'CECA') ? ['CE', 'CECA'] : [branch];
        const notices = await DepartmentNotice.find({ department: { $in: branchArray } }).sort({ createdAt: -1 });
        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({ message: "Error fetching notices" });
    }
});

// Delete a department notice by ID
router.delete('/notices/:id', verifyToken, async (req, res) => {
    try {
        await DepartmentNotice.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Notice deleted." });
    } catch (error) {
        res.status(500).json({ message: "Error deleting notice" });
    }
});


// ============================================================================
// 3. FACULTY LEVEL APIs
// ============================================================================

// Fetch assignments specific to the logged-in faculty with dynamic student counts
router.get('/my-assignments', verifyToken, async (req, res) => {
    try {
        const allocations = await SubjectAllocation.find({ faculty: req.user.id })
            .populate('subject').sort({ semester: 1 });

        const assignmentsWithDetails = await Promise.all(allocations.map(async (alloc) => {
            const allocObj = alloc.toObject();
            const semNum = Number(alloc.semester);
            const semStr = String(alloc.semester);
            const branchRegex = new RegExp(`^${alloc.branch.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i');

            const studentCount = await Student.countDocuments({
                branch: branchRegex,
                $or: [{ semester: semNum }, { semester: semStr }]
            });

            allocObj.totalStudents = studentCount;
            return allocObj;
        }));

        res.json(assignmentsWithDetails);
    } catch (err) {
        console.error("Assignment Fetch Error: ", err);
        res.status(500).json({ error: "Failed to fetch your subjects." });
    }
});

// Faculty responds to an assignment request (Accept or Reject)
router.put('/allocation-response/:id', verifyToken, async (req, res) => {
    try {
        const { response } = req.body;
        if (!['Accepted', 'Rejected'].includes(response)) return res.status(400).json({ message: "Invalid response." });

        await SubjectAllocation.findOneAndUpdate({ _id: req.params.id, faculty: req.user.id }, { status: response }, { new: true });
        res.status(200).json({ message: `Subject ${response.toLowerCase()} successfully.` });
    } catch (error) {
        res.status(500).json({ message: "Error updating status" });
    }
});

// Fetch detailed list of students assigned to the logged-in faculty, including their attendance stats
router.get('/my-students', verifyToken, async (req, res) => {
    try {
        const allocations = await SubjectAllocation.find({ faculty: req.user.id, status: 'Accepted' }).populate('subject');
        if (allocations.length === 0) return res.status(200).json([]);

        const studentQueries = allocations.map(alloc => ({
            branch: new RegExp(`^${alloc.branch.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i'),
            $or: [{ semester: Number(alloc.semester) }, { semester: String(alloc.semester) }],
            isApproved: true
        }));

        const students = await Student.find({ $or: studentQueries }).select('-password');

        const formattedStudents = await Promise.all(students.map(async (student) => {
            const mySubjects = allocations.filter(a =>
                a.branch.toLowerCase() === student.branch.toLowerCase() &&
                String(a.semester) === String(student.semester)
            ).map(a => a.subject.subjectName);

            let subjectAttendanceStr = "0%";
            let overallAttendanceStr = "0%";
            let totalSubClasses = 0;
            let presentSubClasses = 0;

            try {
                totalSubClasses = await Attendance.countDocuments({ student: student._id, subject: { $in: mySubjects } });
                presentSubClasses = await Attendance.countDocuments({ student: student._id, subject: { $in: mySubjects }, status: 'Present' });

                if (totalSubClasses > 0) {
                    subjectAttendanceStr = `${Math.round((presentSubClasses / totalSubClasses) * 100)}%`;
                } else {
                    subjectAttendanceStr = "No Classes";
                }

                const semNum = Number(student.semester);
                const semStr = String(student.semester);

                const totalOverallClasses = await Attendance.countDocuments({
                    student: student._id,
                    $or: [{ semester: semNum }, { semester: semStr }]
                });
                const presentOverallClasses = await Attendance.countDocuments({
                    student: student._id,
                    $or: [{ semester: semNum }, { semester: semStr }],
                    status: 'Present'
                });

                if (totalOverallClasses > 0) {
                    overallAttendanceStr = `${Math.round((presentOverallClasses / totalOverallClasses) * 100)}%`;
                } else {
                    overallAttendanceStr = "No Classes";
                }
            } catch (err) {
                subjectAttendanceStr = "N/A";
                overallAttendanceStr = "N/A";
            }

            return {
                id: student._id, regNo: student.regNo, name: student.name,
                branch: student.branch, semester: student.semester, email: student.email,
                phone: student.mobile || "Not Added", parentName: student.parentName || "Not Provided",
                parentPhone: student.parentPhone || "Not Provided", cgpa: student.cgpa || "N/A",
                profilePhoto: student.profilePhoto || null, subjectTotalClasses: totalSubClasses || 0,
                subjectAttendedClasses: presentSubClasses || 0, attendance: subjectAttendanceStr,
                overallAttendance: overallAttendanceStr, assignedSubjects: mySubjects.join(", ")
            };
        }));

        res.status(200).json(formattedStudents);
    } catch (err) {
        console.error("Student Fetch Error:", err);
        res.status(500).json({ error: "Failed to fetch students." });
    }
});

// Get subjects assigned to the faculty to build the dropdown menu for taking attendance
router.get('/my-attendance-classes', verifyToken, async (req, res) => {
    try {
        const allocations = await SubjectAllocation.find({ faculty: req.user.id, status: 'Accepted' }).populate('subject');
        if (allocations.length === 0) return res.status(200).json([]);

        const classList = allocations.map(alloc => ({
            id: alloc._id, branch: alloc.branch, semester: alloc.semester,
            subjectId: alloc.subject._id, subjectName: alloc.subject.subjectName,
            subjectCode: alloc.subject.subjectCode, label: `${alloc.subject.subjectName} (${alloc.branch} - Sem ${alloc.semester})`
        }));

        res.status(200).json(classList);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch assigned classes." });
    }
});

// Fetch list of students for marking attendance in a specific class
router.get('/class-students-attendance', verifyToken, async (req, res) => {
    try {
        const { branch, semester } = req.query;
        const students = await Student.find({
            branch: new RegExp(`^${branch.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i'),
            $or: [{ semester: Number(semester) }, { semester: String(semester) }],
            isApproved: true
        }).select('regNo name');

        res.status(200).json(students);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch students for attendance." });
    }
});

// Fetch allocations for a specific faculty ID (Used by HODs)
router.get('/faculty-assignments/:facultyId', verifyToken, async (req, res) => {
    try {
        const allocations = await SubjectAllocation.find({ faculty: req.params.facultyId, status: 'Accepted' }).populate('subject').sort({ semester: 1 });
        res.json(allocations);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch allocations." });
    }
});


// ============================================================================
// 4. STUDENT LEVEL APIs
// ============================================================================

// Fetch the syllabus for the logged-in student based on their branch and semester
router.get('/student-syllabus', verifyToken, async (req, res) => {
    try {
        const { branch, semester } = req.query;
        const syllabusData = await SubjectAllocation.find({ branch, semester, status: 'Accepted' })
            .populate('subject', 'subjectCode subjectName acronym credits').populate('faculty', 'name email');
        res.status(200).json(syllabusData);
    } catch (error) {
        res.status(500).json({ message: "Error fetching student syllabus" });
    }
});


// ============================================================================
// 5. TIMETABLE & CLASH MANAGEMENT APIs
// ============================================================================

// Fetch the full weekly timetable for a department (Used by HOD / Academic Incharge)
router.get('/timetable', verifyToken, async (req, res) => {
    try {
        const { branch, semester } = req.query;
        const query = { department: branch };
        if (semester && semester !== 'All') query.semester = semester;

        const schedule = await TimeTable.find(query)
            .populate('subject', 'subjectName subjectCode acronym')
            .populate('faculty', 'name empId department')
            .sort({ day: 1, periodId: 1 });
        res.status(200).json(schedule);
    } catch (err) {
        res.status(500).json({ error: "Error fetching timetable" });
    }
});

// 🌟 NEW: Fetch the full weekly timetable for the LOGGED-IN FACULTY
router.get('/timetable/faculty/all', verifyToken, async (req, res) => {
    try {
        // req.user.id tumhare token se aayega jo login karte waqt bana tha
        const facultyTimetable = await TimeTable.find({ faculty: req.user.id })
            .populate('subject', 'subjectName subjectCode acronym')
            .sort({ day: 1, periodId: 1 });
            
        res.status(200).json(facultyTimetable);
    } catch (err) {
        console.error("Fetch Faculty Timetable Error:", err);
        res.status(500).json({ error: "Failed to fetch faculty timetable" });
    }
});

// Fetch the full weekly timetable for STUDENTS
router.get('/timetable/student', verifyToken, async (req, res) => {
    try {
        // Frontend dynamically filter karega logged-in student ke branch aur semester ke hisaab se
        const studentTimetable = await TimeTable.find()
            .populate('subject', 'subjectName subjectCode acronym')
            .populate('faculty', 'name department');
            
        res.status(200).json(studentTimetable);
    } catch (err) {
        console.error("Fetch Student Timetable Error:", err);
        res.status(500).json({ error: "Failed to fetch student timetable" });
    }
});

// Fetch only today's classes for a department
router.get('/timetable/today', verifyToken, async (req, res) => {
    try {
        const { branch } = req.query;
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        const todaysClasses = await TimeTable.find({ department: branch, day: days[new Date().getDay()] })
            .populate('subject', 'subjectName subjectCode acronym')
            .populate('faculty', 'name department')
            .sort({ periodId: 1 });
        res.status(200).json(todaysClasses);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch today's classes" });
    }
});

// Report a timetable clash
router.post('/timetable/clash', verifyToken, async (req, res) => {
    try {
        const report = new ClashReport({ timeTableId: req.body.timeTableId, reportedBy: req.user.id, reason: req.body.reason });
        await report.save();
        res.status(201).json({ message: "Clash reported." });
    } catch (err) {
        res.status(500).json({ error: "Failed to report clash" });
    }
});

// Fetch reported clashes (Filtered for HOD, All for Academic Incharge)
router.get('/timetable/clashes', verifyToken, async (req, res) => {
    try {
        const { branch, status } = req.query;
        
        // Default filter: Sirf pending clashes dikhao
        let clashQuery = { status: status || 'Pending' };

        // Agar URL me branch pass hua hai (Matlab HOD check kar raha hai)
        if (branch) {
            // Note: Schema ke according yahan 'department' ya 'branch' dono check kar liye hain safe side ke liye
            const deptTimetables = await TimeTable.find({ 
                $or: [{ department: branch }, { branch: branch }] 
            });
            clashQuery.timeTableId = { $in: deptTimetables.map(t => t._id) };
        }
        // Agar branch pass NAHI hua hai (Matlab Academic Incharge check kar raha hai), 
        // toh clashQuery me timeTableId filter mat lagao. Wo automatically SAARE clashes utha lega!

        const clashes = await ClashReport.find(clashQuery)
            .populate('reportedBy', 'name department'); // 'department' add kiya taaki Incharge ko pata chale kis department ka issue hai

        res.status(200).json(clashes);
    } catch (err) {
        console.error("Clash Fetching Error:", err);
        res.status(500).json({ error: "Failed to fetch clashes" });
    }
});
// -----------------------------------------------------------------------------
// HOD APIs for Student Profile (Marks & Medical Leave)
// -----------------------------------------------------------------------------

// A. Get all marks for a specific student
router.get('/student-marks/:id', verifyToken, async (req, res) => {
    try {
        const marks = await Marks.find({ student: req.params.id });
        res.status(200).json(marks);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch marks" });
    }
});

// B. Update Medical Leave for a student
router.put('/update-medical/:id', verifyToken, async (req, res) => {
    try {
        const { medicalLeave } = req.body;
        if (medicalLeave > 15 || medicalLeave < 0) {
            return res.status(400).json({ message: "Medical leave must be between 0% and 15%" });
        }
        await Student.findByIdAndUpdate(req.params.id, { medicalLeave: medicalLeave });
        res.status(200).json({ message: "Medical leave approved successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update medical leave" });
    }
});

// For Time table feach for student
router.get('/timetable/student', verifyToken, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id);
        if (!student) return res.status(404).json({ message: "Student not found" });

        // Fetch timetable for student's department and semester
        const schedule = await TimeTable.find({
            department: student.branch,
            semester: student.semester
        })
        .populate('subject', 'subjectName type subjectCode')
        .populate('faculty', 'name'); // Gets faculty name

        res.status(200).json(schedule);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
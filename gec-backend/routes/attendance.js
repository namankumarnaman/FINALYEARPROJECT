const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { verifyToken } = require('../middleware/auth'); // Middleware to ensure only logged-in users access these routes

// -----------------------------------------------------------------------------
// 1. GET STUDENT ATTENDANCE (By ID): Fetches all attendance records for one student.
// -----------------------------------------------------------------------------
router.get('/student/:id', verifyToken, async (req, res) => {
    try {
        const records = await Attendance.find({ student: req.params.id }).sort({ date: -1 });
        res.json(records);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch attendance" });
    }
});

// -----------------------------------------------------------------------------
// 2. MONITOR ATTENDANCE: Used by Principal and HOD to see overall percentages.
// -----------------------------------------------------------------------------
router.get('/monitor', verifyToken, async (req, res) => {
    try {
        const { branch, semester } = req.query;
        let matchStage = { isApproved: true };

        if (branch && branch !== 'All') {
            matchStage.branch = { $regex: new RegExp(branch.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i') };
        }
        if (semester && semester !== 'All') {
            matchStage.semester = parseInt(semester);
        }

        const students = await Student.find(matchStage).select('name regNo branch semester');
        const studentIds = students.map(s => s._id);
        const attendanceRecords = await Attendance.find({ student: { $in: studentIds } });

        const monitoringData = students.map(student => {
            const studentAtt = attendanceRecords.filter(a => a.student.toString() === student._id.toString());
            const totalClasses = studentAtt.length;
            const attendedClasses = studentAtt.filter(a => a.status === 'Present').length;
            const percentage = totalClasses === 0 ? 0 : Math.round((attendedClasses / totalClasses) * 100);

            return {
                _id: student._id,
                name: student.name,
                regNo: student.regNo,
                branch: student.branch,
                semester: student.semester,
                totalClasses,
                attendedClasses,
                percentage
            };
        });

        res.json(monitoringData);
    } catch (err) {
        console.error("Monitor Error:", err);
        res.status(500).json({ error: "Failed to load monitoring data" });
    }
});

// -----------------------------------------------------------------------------
// 3. MY ATTENDANCE: Used by the Student Portal to show their own stats.
// -----------------------------------------------------------------------------
router.get('/my-attendance', verifyToken, async (req, res) => {
    try {
        const records = await Attendance.find({ student: req.user.id }).sort({ date: -1 });

        const summary = {};
        let totalClasses = 0;
        let totalPresent = 0;

        records.forEach(record => {
            totalClasses++;
            if (record.status === 'Present') totalPresent++;
            if (!summary[record.subject]) summary[record.subject] = { total: 0, att: 0 };
            summary[record.subject].total += 1;
            if (record.status === "Present") summary[record.subject].att += 1;
        });

        const overallPerc = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;
        const subjectWise = Object.keys(summary).map(sub => ({
            subject: sub,
            total: summary[sub].total,
            attended: summary[sub].att,
            percentage: Math.round((summary[sub].att / summary[sub].total) * 100)
        }));

        res.json({
            overall: { totalClasses, totalPresent, percentage: overallPerc },
            subjectWise,
            dateWise: records
        });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch your attendance" });
    }
});

// -----------------------------------------------------------------------------
// 4. MARK ATTENDANCE: Used by Faculty to save attendance for the first time.
// -----------------------------------------------------------------------------
router.post('/mark', verifyToken, async (req, res) => {
    try {
        const { attendanceRecords } = req.body;

        if (!attendanceRecords || attendanceRecords.length === 0) {
            return res.status(400).json({ message: "No attendance data provided." });
        }

        await Attendance.insertMany(attendanceRecords);
        res.json({ message: "Attendance marked successfully!" });
    } catch (err) {
        console.error("Mark Attendance Error:", err);
        if (err.code === 11000) {
            return res.status(409).json({ message: "Attendance for this subject on this date has already been marked." });
        }
        res.status(500).json({ message: "Failed to mark attendance" });
    }
});

// -----------------------------------------------------------------------------
// 5. CHECK EXISTING ATTENDANCE: Checks if attendance is already marked for Edit Mode.
// -----------------------------------------------------------------------------
router.get('/check-existing', verifyToken, async (req, res) => {
    try {
        const { subject, date, semester } = req.query;
        const existingRecords = await Attendance.find({
            subject: subject,
            date: date,
            semester: String(semester)
        });
        res.status(200).json(existingRecords);
    } catch (err) {
        console.error("Check Existing Error:", err);
        res.status(500).json({ error: "Failed to check existing attendance" });
    }
});

// -----------------------------------------------------------------------------
// 6. UPDATE ATTENDANCE: Used by Faculty to edit an already marked attendance.
// -----------------------------------------------------------------------------
router.put('/update-mark', verifyToken, async (req, res) => {
    try {
        const { attendanceRecords } = req.body;

        if (!attendanceRecords || attendanceRecords.length === 0) {
            return res.status(400).json({ message: "No attendance data provided." });
        }

        const { subject, date, semester } = attendanceRecords[0];

        // Delete old records first to avoid duplicate key errors
        await Attendance.deleteMany({
            subject: subject,
            date: date,
            semester: String(semester)
        });

        // Insert the updated records
        await Attendance.insertMany(attendanceRecords);

        res.json({ message: "Attendance updated successfully!" });
    } catch (err) {
        console.error("Update Attendance Error:", err);
        res.status(500).json({ error: "Failed to update attendance" });
    }
});
// -----------------------------------------------------------------------------
// 7. GET SUBJECT FULL REPORT: Fetches all dates for a subject to build Excel report
// -----------------------------------------------------------------------------
router.get('/subject-report', verifyToken, async (req, res) => {
    try {
        const { subject, branch, semester } = req.query;

        // 1. Get all students of this class, sorted by Registration Number
        let matchStage = { isApproved: true };
        if (branch) matchStage.branch = new RegExp(`^${branch.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i');
        if (semester) matchStage.$or = [{ semester: Number(semester) }, { semester: String(semester) }];

        const students = await Student.find(matchStage).select('name regNo branch semester').sort({ regNo: 1 });

        // 2. Get all attendance records for this subject and class
        const attendance = await Attendance.find({
            subject: subject,
            semester: String(semester)
        }).sort({ date: 1 }); // Sort dates chronologically

        res.status(200).json({ students, attendance });
    } catch (err) {
        console.error("Report Fetch Error:", err);
        res.status(500).json({ error: "Failed to generate report data" });
    }
});
// -----------------------------------------------------------------------------
// 8. TODAY'S COLLEGE ATTENDANCE SUMMARY (For Principal Dashboard)
// -----------------------------------------------------------------------------
router.get('/today-summary', verifyToken, async (req, res) => {
    try {
        // Aaj ki date nikalna (YYYY-MM-DD)
        const today = new Date().toISOString().split('T')[0];

        // Aaj total kitni attendance lagi aur kitne present the
        const totalMarkedToday = await Attendance.countDocuments({ date: today });
        const totalPresentToday = await Attendance.countDocuments({ date: today, status: 'Present' });

        let todaysPercentage = 0;
        if (totalMarkedToday > 0) {
            todaysPercentage = Math.round((totalPresentToday / totalMarkedToday) * 100);
        }

        res.json({
            date: today,
            totalMarked: totalMarkedToday,
            totalPresent: totalPresentToday,
            percentage: todaysPercentage
        });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch today's summary" });
    }
});
module.exports = router;
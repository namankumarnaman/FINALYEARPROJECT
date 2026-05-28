const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const Assignment = require('../models/Assignment'); 
const AssignmentSubmission = require('../models/AssignmentSubmission'); 

// ---------------------------------------------------------------------------
// 1. Fetch Students (For Faculty Marks Entry Panel)
// ---------------------------------------------------------------------------
router.get('/class-list', verifyToken, async (req, res) => {
    try {
        const { branch, semester, subject } = req.query;
        const escapedBranch = branch.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');

        // Find all approved students in this branch and semester
        const students = await Student.find({ 
            branch: new RegExp(`^${escapedBranch}$`, 'i'), 
            $or: [{ semester: Number(semester) }, { semester: String(semester) }],
            isApproved: true
        }).select('name regNo medicalLeave').sort({ regNo: 1 });

        // Calculate attendance and format data for each student
        const result = await Promise.all(students.map(async (student) => {
            const totalClasses = await Attendance.countDocuments({ student: student._id, subject: subject });
            const presentClasses = await Attendance.countDocuments({ student: student._id, subject: subject, status: 'Present' });
            
            let baseAtt = 0;
            if (totalClasses > 0) {
                baseAtt = Math.round((presentClasses / totalClasses) * 100);
            }

            const medLeave = student.medicalLeave || 0;
            let finalAttPercent = Math.min(baseAtt + medLeave, 100);

            // Calculate auto attendance marks based on university criteria (Max 5)
            let autoAttMarks = 0;
            if (finalAttPercent >= 95) autoAttMarks = 5;
            else if (finalAttPercent >= 90) autoAttMarks = 4;
            else if (finalAttPercent >= 85) autoAttMarks = 3;
            else if (finalAttPercent >= 80) autoAttMarks = 2;
            else if (finalAttPercent >= 75) autoAttMarks = 1;
            else autoAttMarks = 0;

            // Fetch existing marks if any
            const existingMarks = await Marks.findOne({ student: student._id, subject: subject, semester: String(semester) });

            return {
                studentId: student._id,
                regNo: student.regNo,
                name: student.name,
                attendancePercent: finalAttPercent, 
                autoAttendanceMarks: autoAttMarks, 
                midTerm: existingMarks ? existingMarks.midTerm : "",
                assignment: existingMarks ? existingMarks.assignment : "",
            };
        }));

        res.status(200).json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch marks data." });
    }
});

// ---------------------------------------------------------------------------
// 2. Save Marks (With Auto-Sync to Assignments Portal)
// ---------------------------------------------------------------------------
router.post('/save', verifyToken, async (req, res) => {
    try {
        const { subject, subjectCode, semester, marksData } = req.body;
        const facultyId = req.user.id;

        // Fetch all assignments created by this faculty to find a matching one
        const facultyAssignments = await Assignment.find({ faculty: facultyId }).populate({
            path: 'classData',
            populate: { path: 'subject' }
        });
        
        // Find the specific assignment that matches this class and subject
        const targetAssignment = facultyAssignments.find(a => 
            a.classData && 
            (a.classData.subject?.subjectName === subject || a.classData.subject === subject) &&
            String(a.classData.semester) === String(semester)
        );

        for (let data of marksData) {
            // Check if any mark is missing (TBA)
            const isPending = data.midTerm === "TBA" || data.assignment === "TBA";
            
            // Calculate total. If any section is pending, total is TBA
            const total = isPending 
                ? "TBA" 
                : String(Number(data.midTerm || 0) + Number(data.assignment || 0) + Number(data.autoAttendanceMarks || 0));
            
            // 1. Save marks into the main Internal Marks database
            await Marks.findOneAndUpdate(
                { student: data.studentId, subject: subject, semester: semester },
                { 
                    faculty: facultyId,
                    subjectCode: subjectCode || 'N/A', 
                    midTerm: data.midTerm,
                    assignment: data.assignment,
                    attendanceMarks: String(data.autoAttendanceMarks),
                    total: total
                },
                { upsert: true, returnDocument: 'after' } 
            );

            // 2. REVERSE AUTO-SYNC: If faculty enters an assignment mark directly here, update the Assignment portal!
            if (targetAssignment && data.assignment !== "TBA" && data.assignment !== "") {
                const existingSub = await AssignmentSubmission.findOne({ 
                    assignment: targetAssignment._id, 
                    student: data.studentId 
                });

                if (existingSub) {
                    // Update existing submission with new marks
                    existingSub.marks = Number(data.assignment);
                    existingSub.status = 'Graded';
                    await existingSub.save();
                } else {
                    // If student submitted a physical copy (offline) and faculty enters marks here directly
                    const studentDetails = await Student.findById(data.studentId);
                    if (studentDetails) {
                        // Create a "Graded" submission record for them automatically
                        await AssignmentSubmission.create({
                            assignment: targetAssignment._id,
                            student: data.studentId,
                            studentName: studentDetails.name,
                            regNo: studentDetails.regNo,
                            status: 'Graded',
                            marks: Number(data.assignment),
                            feedback: 'Graded via direct marks entry'
                        });
                        
                        // Increase the submission count in the main assignment
                        await Assignment.findByIdAndUpdate(targetAssignment._id, {
                            $addToSet: { submissions: studentDetails._id }
                        });
                    }
                }
            }
        }

        res.status(200).json({ message: "Marks saved and synced to assignments successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to save marks." });
    }
});

// ---------------------------------------------------------------------------
// 3. Get Internal Marks (For Student Dashboard)
// ---------------------------------------------------------------------------
router.get('/internal', verifyToken, async (req, res) => {
    try {
        const { semester } = req.query;
        const studentId = req.user.id; 

        // Find all marks for this student for the selected semester
        const marks = await Marks.find({ 
            student: studentId, 
            semester: semester 
        });

        // Format data properly for the student table
        const formattedMarks = marks.map(mark => ({
            _id: mark._id,
            name: mark.subject, 
            code: mark.subjectCode,
            midTerm: mark.midTerm,
            assignments: mark.assignment,      
            attendance: mark.attendanceMarks,  
            max: 30 // Maximum marks for internal assessment
        }));

        res.status(200).json(formattedMarks);
    } catch (error) {
        console.error("Marks fetch error:", error);
        res.status(500).json({ message: "Server error while fetching marks" });
    }
});

module.exports = router;
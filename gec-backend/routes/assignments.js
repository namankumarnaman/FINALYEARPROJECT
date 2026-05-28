const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Marks = require('../models/Marks');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const Student = require('../models/Student');

// CLOUDINARY IMPORTS
const { uploadAssignment, uploadSubmission, cloudinary } = require('../middleware/cloudinaryConfig');

// ---------------------------------------------------------
// FACULTY PANEL ROUTES
// ---------------------------------------------------------

// Create a new Assignment
router.post('/create', verifyToken, uploadAssignment.single('file'), async (req, res) => {
    try {
        const { classData, title, description, deadline, maxMarks } = req.body;
        const fileUrl = req.file ? req.file.path : null; // Cloudinary URL

        const newAssignment = new Assignment({
            faculty: req.user.id,
            classData,
            title,
            description,
            deadline,
            maxMarks,
            fileUrl
        });
        await newAssignment.save();
        res.status(201).json({ message: "Assignment Created successfully" });
    } catch (err) {
        console.error("Assignment Create Error:", err);
        res.status(500).json({ error: "Failed to create assignment" });
    }
});

// Get Assignments created by the logged-in Faculty
router.get('/my-created', verifyToken, async (req, res) => {
    try {
        const assignments = await Assignment.find({ faculty: req.user.id })
            .populate({ path: 'classData', populate: { path: 'subject' } })
            .sort({ createdAt: -1 });

        const data = await Promise.all(assignments.map(async (assign) => {
            const submissionCount = await AssignmentSubmission.countDocuments({ assignment: assign._id });
            return {
                _id: assign._id,
                title: assign.title,
                subjectName: assign.classData?.subject?.subjectName || "N/A",
                branch: assign.classData?.branch,
                semester: assign.classData?.semester,
                deadline: assign.deadline,
                maxMarks: assign.maxMarks,
                fileUrl: assign.fileUrl,
                submissionCount
            };
        }));
        res.status(200).json(data);
    } catch (err) {
        console.error("Fetch Faculty Assignments Error:", err);
        res.status(500).json({ error: "Failed to fetch assignments" });
    }
});

// Get all student submissions for a specific Assignment
router.get('/:id/submissions', verifyToken, async (req, res) => {
    try {
        const submissions = await AssignmentSubmission.find({ assignment: req.params.id })
            .populate('student', 'name regNo');

        const data = submissions.map(sub => ({
            _id: sub._id,
            studentName: sub.student?.name || "Unknown Student",
            regNo: sub.student?.regNo || "N/A",
            status: sub.status,
            marks: sub.marks,
            feedback: sub.feedback,
            fileUrl: sub.fileUrl,
            submittedAt: sub.createdAt
        }));
        res.status(200).json(data);
    } catch (err) {
        console.error("Submission fetch error:", err);
        res.status(500).json({ error: "Failed to fetch submissions" });
    }
});

// ---------------------------------------------------------
// Grade or Reject Submission (With Auto-Sync to Internal Marks)
// ---------------------------------------------------------
router.put('/grade/:id', verifyToken, async (req, res) => {
    try {
        const { action, marks, feedback } = req.body;
        const status = action === 'Grade' ? 'Graded' : 'Rejected';
        
        // 1. Update the assignment submission status 
        const submission = await AssignmentSubmission.findByIdAndUpdate(
            req.params.id, 
            { status, marks, feedback },
            { returnDocument: 'after' }
        ).populate('student'); 

        // 2. AUTO-SYNC LOGIC: If graded, push the marks to the Internal Marks table
        if (status === 'Graded') {
            const assignmentInfo = await Assignment.findById(submission.assignment).populate({
                path: 'classData',
                populate: { path: 'subject' }
            });

            if (assignmentInfo && assignmentInfo.classData) {
                const subjectName = assignmentInfo.classData.subject.subjectName;
                const subjectCode = assignmentInfo.classData.subject.subjectCode || "N/A";
                const semester = String(assignmentInfo.classData.semester);
                const studentId = submission.student._id;
                const facultyId = req.user.id;

                const existingMarks = await Marks.findOne({
                    student: studentId,
                    subject: subjectName,
                    semester: semester
                });

                let midTerm = existingMarks && existingMarks.midTerm ? existingMarks.midTerm : "TBA";
                let attMarks = existingMarks && existingMarks.attendanceMarks ? existingMarks.attendanceMarks : "TBA";
                let assignMarks = String(marks); 

                const isPending = midTerm === "TBA" || attMarks === "TBA";
                const total = isPending 
                    ? "TBA" 
                    : String(Number(midTerm === "TBA" ? 0 : midTerm) + Number(assignMarks) + Number(attMarks === "TBA" ? 0 : attMarks));
                await Marks.findOneAndUpdate(
                    { student: studentId, subject: subjectName, semester: semester },
                    {
                        faculty: facultyId,
                        subjectCode: subjectCode,
                        assignment: assignMarks, 
                        midTerm: midTerm,
                        attendanceMarks: attMarks,
                        total: total
                    },
                    { upsert: true, returnDocument: 'after' }
                );
            }
        }

        res.status(200).json({ message: "Submission updated and synced to Internal Marks successfully!" });
    } catch (err) {
        console.error("Grading Error:", err);
        res.status(500).json({ error: "Failed to update submission" });
    }
});

// ---------------------------------------------------------
// STUDENT PANEL ROUTES
// ---------------------------------------------------------

// Get all assignments assigned to the logged-in Student
router.get('/student/my-assignments', verifyToken, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id);
        if (!student) return res.status(404).json({ message: "Student not found" });

        const assignments = await Assignment.find()
            .populate({
                path: 'classData',
                match: { branch: student.branch, semester: String(student.semester) },
                populate: { path: 'subject' }
            })
            .populate('faculty', 'name');

        const matchedAssignments = assignments.filter(a => a.classData !== null);

        const formattedAssignments = await Promise.all(matchedAssignments.map(async (assign) => {
            const submission = await AssignmentSubmission.findOne({
                assignment: assign._id,
                student: student._id
            });

            return {
                _id: assign._id,
                title: assign.title,
                description: assign.description,
                subjectName: assign.classData.subject?.subjectName || "N/A",
                facultyName: assign.faculty?.name || "Faculty",
                deadline: assign.deadline,
                maxMarks: assign.maxMarks,
                fileUrl: assign.fileUrl,
                submission: submission ? {
                    status: submission.status,
                    marks: submission.marks,
                    feedback: submission.feedback,
                    submittedAt: submission.createdAt
                } : null
            };
        }));

        formattedAssignments.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
        res.status(200).json(formattedAssignments);
    } catch (err) {
        console.error("Student Assignments Error:", err);
        res.status(500).json({ error: "Failed to fetch student assignments." });
    }
});

// Handle the file upload when a student submits an assignment
router.post('/student/submit/:assignmentId', verifyToken, uploadSubmission.single('file'), async (req, res) => {
    try {
        const studentId = req.user.id;
        const assignmentId = req.params.assignmentId;
        const fileUrl = req.file ? req.file.path : null; // Cloudinary URL

        if (!fileUrl) return res.status(400).json({ error: "No file uploaded" });

        const newSubmission = await AssignmentSubmission.findOneAndUpdate(
            { assignment: assignmentId, student: studentId },
            {
                fileUrl: fileUrl,
                status: 'Submitted',
            },
            { upsert: true, returnDocument: 'after' }
        );

        res.status(200).json({ message: "Assignment submitted successfully!", submission: newSubmission });
    } catch (err) {
        console.error("Submission Error:", err);
        res.status(500).json({ error: "Failed to submit assignment." });
    }
});

module.exports = router;
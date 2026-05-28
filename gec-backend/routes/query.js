const express = require('express');
const router = express.Router();
const Query = require('../models/Query');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const SubjectAllocation = require('../models/SubjectAllocation');
const { verifyToken } = require('../middleware/auth');

// 1. Fetch ONLY the faculties currently teaching the logged-in student, ALONG WITH their subjects
router.get('/my-faculties', verifyToken, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id);
        if (!student) return res.status(404).json({ message: "Student not found" });

        // Populate both faculty and subject details
        const allocations = await SubjectAllocation.find({
            branch: student.branch,
            semester: student.semester,
            status: 'Accepted'
        })
        .populate('faculty', 'name department _id')
        .populate('subject', 'subjectName'); // Populate subject name

        const uniqueFacultiesMap = new Map();
        
        allocations.forEach(alloc => {
            if (alloc.faculty) {
                const facId = alloc.faculty._id.toString();
                // Handle subject whether it's populated object or string
                const subjectName = alloc.subject ? (alloc.subject.subjectName || alloc.subject) : "General Subject";

                if (!uniqueFacultiesMap.has(facId)) {
                    uniqueFacultiesMap.set(facId, {
                        _id: alloc.faculty._id,
                        name: alloc.faculty.name,
                        department: alloc.faculty.department,
                        subjects: [] // Array to hold subjects for this specific faculty
                    });
                }
                
                // Add subject if it's not already in the list
                if (!uniqueFacultiesMap.get(facId).subjects.includes(subjectName)) {
                    uniqueFacultiesMap.get(facId).subjects.push(subjectName);
                }
            }
        });

        res.status(200).json(Array.from(uniqueFacultiesMap.values()));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching assigned faculties" });
    }
});

// 2. Create a new Query / Doubt (Student Side)
router.post('/create', verifyToken, async (req, res) => {
    try {
        const { facultyId, subject, title, message } = req.body;
        const newQuery = new Query({
            student: req.user.id,
            faculty: facultyId,
            subject: subject,
            title: title,
            message: message,
            status: 'Pending'
        });
        await newQuery.save();
        res.status(201).json({ message: "Doubt sent successfully!", query: newQuery });
    } catch (error) {
        res.status(500).json({ message: "Error creating query", error: error.message });
    }
});

// 3. Get all queries for the logged-in Student
router.get('/student-queries', verifyToken, async (req, res) => {
    try {
        const queries = await Query.find({ student: req.user.id })
            .populate('faculty', 'name department')
            .sort({ createdAt: -1 });
        res.status(200).json(queries);
    } catch (error) {
        res.status(500).json({ message: "Error fetching student queries" });
    }
});

// 4. Get all queries for the logged-in Faculty
router.get('/faculty-queries', verifyToken, async (req, res) => {
    try {
        const queries = await Query.find({ faculty: req.user.id })
            .populate('student', 'name rollNumber branch semester')
            .sort({ createdAt: -1 });
        res.status(200).json(queries);
    } catch (error) {
        res.status(500).json({ message: "Error fetching queries" });
    }
});

// 5. Resolve/Reply to a query (Faculty Side)
router.put('/resolve/:id', verifyToken, async (req, res) => {
    try {
        const { reply } = req.body;
        const query = await Query.findByIdAndUpdate(
            req.params.id,
            { reply, status: 'Resolved' },
            { new: true }
        );
        res.status(200).json({ message: "Query resolved successfully!", query });
    } catch (error) {
        res.status(500).json({ message: "Error resolving query" });
    }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const { verifyToken } = require('../middleware/auth');

// 1. CREATE TICKET 
router.post('/create', verifyToken, async (req, res) => {
    try {
        const { title, description, category, receiverRole, senderName, senderRole, senderDepartment, senderRegNo, senderSemester } = req.body;

        const cleanDepartment = senderDepartment ? senderDepartment.trim().toUpperCase() : 'GENERAL';

        const newGrievance = new Grievance({
            title, description, category, receiverRole,
            senderId: req.user.id,
            senderName, senderRole,
            senderDepartment: senderDepartment.trim().toUpperCase(),
            senderRegNo,   
            senderSemester   
        });

        await newGrievance.save();
        res.status(201).json({ message: "Ticket raised successfully.", grievance: newGrievance });
    } catch (error) {
        console.error("Error creating ticket:", error);
        res.status(500).json({ message: "Error raising ticket", error: error.message });
    }
});

// 2. GET INCOMING TICKETS (HOD receives from Students & Faculties of their Dept)
router.get('/incoming/hod-list', verifyToken, async (req, res) => {
    try {
        let hodDept = req.user.department;
        if (!hodDept) return res.status(400).json({ message: "HOD department not found in token" });

        // Clean HOD department
        hodDept = hodDept.trim().toUpperCase();

        let branchFilter = [hodDept];

        if (hodDept === 'CE' || hodDept === 'CECA') {
            branchFilter = ['CE', 'CECA', 'CIVIL'];
        }

        // Fix: Helper function to escape special characters like '(' and ')' in 'CSE(DS)'
        const escapeRegex = (string) => string.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

        // Apply escapeRegex before converting to RegExp
        const regexFilters = branchFilter.map(branch => new RegExp(`^${escapeRegex(branch)}$`, 'i'));

        // Query: Get tickets where receiver is 'hod' AND senderDepartment matches any variation
        const grievances = await Grievance.find({
            receiverRole: 'hod',
            senderDepartment: { $in: regexFilters }
        }).sort({ createdAt: -1 });

        res.status(200).json(grievances);
    } catch (error) {
        console.error("HOD Incoming Error:", error);
        res.status(500).json({ message: "Error fetching incoming tickets" });
    }
});

// Fallback for direct params (If needed elsewhere)
router.get('/incoming/:department', verifyToken, async (req, res) => {
    try {
        const branchArray = (req.params.department === 'CE' || req.params.department === 'CECA') ? ['CE', 'CECA'] : [req.params.department];

        // Fix: Added escapeRegex here as well
        const escapeRegex = (string) => string.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

        const grievances = await Grievance.find({
            receiverRole: 'hod',
            senderDepartment: { $in: branchArray.map(b => new RegExp(`^${escapeRegex(b)}$`, 'i')) }
        }).sort({ createdAt: -1 });

        res.status(200).json(grievances);
    } catch (error) {
        res.status(500).json({ message: "Error fetching incoming tickets" });
    }
});

// Fallback for direct params (If needed elsewhere)
router.get('/incoming/:department', verifyToken, async (req, res) => {
    try {
        const branchArray = (req.params.department === 'CE' || req.params.department === 'CECA') ? ['CE', 'CECA'] : [req.params.department];

        const grievances = await Grievance.find({
            receiverRole: 'hod',
            senderDepartment: { $in: branchArray.map(b => new RegExp(`^${b}$`, 'i')) }
        }).sort({ createdAt: -1 });

        res.status(200).json(grievances);
    } catch (error) {
        res.status(500).json({ message: "Error fetching incoming tickets" });
    }
});

// 3. GET OUTGOING TICKETS (HOD sends to Principal)
router.get('/outgoing', verifyToken, async (req, res) => {
    try {
        const grievances = await Grievance.find({
            senderId: req.user.id,
            receiverRole: 'principal'
        }).sort({ createdAt: -1 });

        res.status(200).json(grievances);
    } catch (error) {
        res.status(500).json({ message: "Error fetching outgoing tickets" });
    }
});

// 4. RESOLVE / UPDATE STATUS OF TICKET
router.put('/resolve/:id', verifyToken, async (req, res) => {
    try {
        const { status, resolutionRemark } = req.body;

        const updatedGrievance = await Grievance.findByIdAndUpdate(req.params.id, {
            status,
            resolutionRemark,
            resolvedBy: req.user.id
        }, { new: true });

        res.status(200).json({ message: "Ticket status updated.", updatedGrievance });
    } catch (error) {
        res.status(500).json({ message: "Error updating ticket" });
    }
});

// 5. GET ALL PRINCIPAL TICKETS (Principal Dashboard)
router.get('/principal/all', verifyToken, async (req, res) => {
    try {
        const grievances = await Grievance.find({ receiverRole: 'principal' })
            .sort({ createdAt: -1 });
        res.status(200).json(grievances);
    } catch (error) {
        res.status(500).json({ message: "Error fetching principal tickets" });
    }
});

// 6. ADD REPLY TO TICKET
router.post('/reply/:id', verifyToken, async (req, res) => {
    try {
        const { text, sender } = req.body;
        const grievance = await Grievance.findById(req.params.id);

        grievance.replies.push({ text, sender });

        if (sender !== 'student' && sender !== 'Student' && (grievance.status === 'Pending' || grievance.status === 'Open')) {
            grievance.status = 'In Progress';
        }

        await grievance.save();
        res.status(200).json(grievance);
    } catch (error) {
        res.status(500).json({ message: "Error adding reply" });
    }
});

// 7. GET STUDENT TICKETS
router.get('/student/my-tickets', verifyToken, async (req, res) => {
    try {
        const tickets = await Grievance.find({ senderId: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(tickets);
    } catch (error) {
        console.error("Fetch Student Tickets Error:", error);
        res.status(500).json({ message: "Error fetching student tickets" });
    }
});

// 8. GET STAFF INCOMING TICKETS
router.get('/staff/incoming', verifyToken, async (req, res) => {
    try {
        const role = req.user.role;
        const tickets = await Grievance.find({ receiverRole: role }).sort({ createdAt: -1 });
        res.status(200).json(tickets);
    } catch (error) {
        res.status(500).json({ message: "Error fetching staff tickets" });
    }
});

module.exports = router;
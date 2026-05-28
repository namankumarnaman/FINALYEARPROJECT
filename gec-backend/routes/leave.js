const express = require('express');
const router = express.Router(); 
const LeaveRequest = require('../models/LeaveRequest');

// 🌟 CHANGE 1: Purane DepartmentNotice ki jagah naya Notice import kiya
const Notice = require('../models/Notice'); 

const { verifyToken } = require('../middleware/auth');

// -----------------------------------------------------------------------------
// FACULTY ROUTES
// -----------------------------------------------------------------------------

// 1. APPLY FOR LEAVE (Faculty)
router.post('/apply', verifyToken, async (req, res) => {
    try {
        const { department, leaveType, fromDate, toDate, reason } = req.body;
        
        const newLeave = new LeaveRequest({
            faculty: req.user.id,
            department,
            leaveType,
            fromDate,
            toDate,
            reason
        });

        await newLeave.save();
        res.status(201).json({ message: "Leave application submitted successfully!", leave: newLeave });
    } catch (error) {
        res.status(500).json({ message: "Failed to apply leave", error: error.message });
    }
});

// 2. GET MY LEAVES (Faculty History)
router.get('/my-leaves', verifyToken, async (req, res) => {
    try {
        const leaves = await LeaveRequest.find({ faculty: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(leaves);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch leave history" });
    }
});


// -----------------------------------------------------------------------------
// HOD ROUTES
// -----------------------------------------------------------------------------

// 3. GET ALL LEAVE REQUESTS FOR A DEPARTMENT (HOD View)
router.get('/department/:branch', verifyToken, async (req, res) => {
    try {
        const { branch } = req.params;
        const branchArray = (branch === 'CE' || branch === 'CECA') ? ['CE', 'CECA'] : [branch];
        
        const requests = await LeaveRequest.find({ department: { $in: branchArray } })
            .populate('faculty', 'name empId')
            .populate('substituteFaculty', 'name')
            .sort({ createdAt: -1 });
            
        res.status(200).json(requests);
    } catch (error) {
        res.status(500).json({ message: "Error fetching leave requests", error: error.message });
    }
});

// 4. APPROVE LEAVE
router.put('/approve/:id', verifyToken, async (req, res) => {
    try {
        const { actionType, substituteFacultyId, hodRemarks } = req.body;
        
        const leave = await LeaveRequest.findById(req.params.id).populate('faculty');
        if (!leave) return res.status(404).json({ message: "Leave request not found" });

        leave.status = 'Approved';
        leave.actionType = actionType;
        leave.hodRemarks = hodRemarks || '';
        
        if (actionType === 'Substitute') {
            leave.substituteFaculty = substituteFacultyId;
        }

        await leave.save();

        // 🌟 CHANGE 2: Naye Unified Notice ke hisaab se format update kiya
        if (actionType === 'CancelClasses') {
            const newNotice = new Notice({
                title: `Class Cancellation Notice - ${leave.faculty.name}`,
                description: `This is to inform all students that the classes scheduled by ${leave.faculty.name} from ${new Date(leave.fromDate).toLocaleDateString()} to ${new Date(leave.toDate).toLocaleDateString()} will remain cancelled.`,
                category: 'Notice',
                audience: 'Students',
                department: leave.department,
                issuedByRole: 'HOD',
                publishedBy: req.user.id
            });
            await newNotice.save();
        }

        res.status(200).json({ message: "Leave approved successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Error approving leave", error: error.message });
    }
});

// 5. REJECT LEAVE
router.put('/reject/:id', verifyToken, async (req, res) => {
    try {
        const { hodRemarks } = req.body;
        await LeaveRequest.findByIdAndUpdate(
            req.params.id, 
            { status: 'Rejected', hodRemarks: hodRemarks || 'Leave Denied by HOD' }
        );
        res.status(200).json({ message: "Leave rejected." });
    } catch (error) {
        res.status(500).json({ message: "Error rejecting leave" });
    }
});

module.exports = router;
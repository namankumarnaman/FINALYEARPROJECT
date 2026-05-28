const express = require('express');
const router = express.Router();
const { verifyToken, verifyActiveRole } = require('../middleware/auth');
const Student = require('../models/Student'); 
const HostelBill = require('../models/HostelBill'); 

// Create a Transaction Database Schema inside your models folder
const mongoose = require('mongoose');
const transactionSchema = new mongoose.Schema({
    id: { type: String, required: true }, // TXN-123456
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    studentName: String,
    regNo: String,
    branch: String,
    semester: Number,
    feeType: String,
    amount: Number,
    status: { type: String, default: 'Success' },
    date: { type: Date, default: Date.now },
    relatedId: String 
});
const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);

// 1. Process Central Payment
router.post('/pay', verifyToken, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id || req.user._id);
        
        if (!student) {
            return res.status(404).json({ message: "Student not found." });
        }

        const { feeType, amount, relatedId, breakdown } = req.body;
        
        // Function to create a transaction record
        const createTxn = async (type, amt, relId) => {
            const newTxn = new Transaction({
                id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
                studentId: student._id,
                studentName: student.name,
                regNo: student.regNo || student.rollNo,
                branch: student.branch || student.department,
                semester: student.semester,
                feeType: type,
                amount: amt,
                status: 'Success',
                relatedId: relId
            });
            await newTxn.save();
        };

        // SCENARIO 1: Single Item Payment (Like Hostel Fee)
        if (feeType === 'Hostel Fee') {
            await createTxn(feeType, amount, relatedId);
            // MAIN LOGIC: Mark Hostel Bill as Paid
            await HostelBill.findByIdAndUpdate(relatedId, { status: 'Paid' });
        } 
        
        // SCENARIO 2: Bulk General Fee Payment
        else if (breakdown && breakdown.length > 0) {
            for (let item of breakdown) {
                await createTxn(item.type, item.amount, null);
                // If Library fine logic is added later, it goes here
            }
        }

        res.status(200).json({ message: "Payment processed & updated successfully across portals." });
    } catch (err) {
        console.error("Payment Error:", err);
        res.status(500).json({ message: "Payment failed." });
    }
});

// 2. Fetch All Transactions for Principal Dashboard
router.get('/transactions', verifyToken, verifyActiveRole('principal'), async (req, res) => {
    try {
        const txns = await Transaction.find().sort({ date: -1 });
        res.status(200).json(txns);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch transactions." });
    }
});

// 3. Fetch My Transactions (Student Portal History)
router.get('/my-transactions', verifyToken, async (req, res) => {
    try {
        const studentId = req.user.id || req.user._id;
        
        // Find transactions specifically for the logged-in student
        const myTxns = await Transaction.find({ studentId: studentId }).sort({ date: -1 });
        
        res.status(200).json(myTxns);
    } catch (err) {
        console.error("Error fetching student transactions:", err);
        res.status(500).json({ message: "Failed to fetch history." });
    }
});

module.exports = router;
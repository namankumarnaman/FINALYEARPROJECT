const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    studentName: { type: String, required: true },
    rollNo: { type: String, required: true },
    room: { type: String, required: true },
    hostelName: { type: String, required: true }, // "Boys Hostel" or "Girls Hostel"
    month: { type: String, required: true },
    roomRent: { type: Number, default: 1300 },
    messFee: { type: Number, default: 3400 },
    leaveDays: { type: Number, default: 0 },
    fines: { type: Number, default: 0 },
    amount: { type: Number, required: true }, // Final calculated amount
    status: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    dueDate: { type: Date },
    remarks: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('HostelBill', billSchema);
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    hostelName: { type: String, enum: ['Boys Hostel', 'Girls Hostel'], required: true },
    floor: { type: Number, required: true },
    roomNumber: { type: Number, required: true },
    capacity: { type: Number, required: true }, // 1 for Single, 3 for Triple
    occupants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }], // Array of assigned students
    isFull: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('HostelRoom', roomSchema);
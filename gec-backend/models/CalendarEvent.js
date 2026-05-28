const mongoose = require('mongoose');

const calendarEventSchema = new mongoose.Schema({
    title: { type: String, required: true }, // Holiday Name / Event Name
    date: { type: Date, required: true }, // 2026-01-01
    day: { type: String }, // Monday, Tuesday etc.
    duration: { type: String, default: "01 Day" }, // 01 Day, 03 Days
    type: { type: String, enum: ['Holiday', 'Exam', 'Event'], default: 'Holiday' },
    
    // PDF Store karne ke liye (Sirf ek special entry banayenge jisme pdfUrl hogi)
    isPdf: { type: Boolean, default: false }, 
    pdfUrl: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model('CalendarEvent', calendarEventSchema);
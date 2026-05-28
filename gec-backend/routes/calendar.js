const express = require('express');
const router = express.Router();
const CalendarEvent = require('../models/CalendarEvent');
const { verifyToken } = require('../middleware/auth'); // Incharge authentication ke liye

// ==========================================
// 1. GET ALL EVENTS (PUBLIC API - Sab dekh sakte hain)
// ==========================================
router.get('/events', async (req, res) => {
    try {
        const events = await CalendarEvent.find({ isPdf: false }).sort({ date: 1 });
        const pdfEntry = await CalendarEvent.findOne({ isPdf: true }); // PDF link nikalne ke liye
        
        res.status(200).json({ events, pdfUrl: pdfEntry ? pdfEntry.pdfUrl : null });
    } catch (error) {
        res.status(500).json({ message: "Error fetching calendar data." });
    }
});

// ==========================================
// 2. ADD NEW EVENT (Only Academic Incharge)
// ==========================================
router.post('/events', verifyToken, async (req, res) => {
    try {
        const newEvent = new CalendarEvent(req.body);
        await newEvent.save();
        res.status(201).json({ message: "Event added successfully!", event: newEvent });
    } catch (error) {
        res.status(500).json({ message: "Error adding event." });
    }
});

// ==========================================
// 3. DELETE EVENT (Only Academic Incharge)
// ==========================================
router.delete('/events/:id', verifyToken, async (req, res) => {
    try {
        await CalendarEvent.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Event deleted!" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting event." });
    }
});

// ==========================================
// 4. UPDATE PDF URL (Only Academic Incharge)
// ==========================================
router.post('/upload-pdf-url', verifyToken, async (req, res) => {
    try {
        const { pdfUrl } = req.body;
        // Check if PDF entry exists
        let pdfEntry = await CalendarEvent.findOne({ isPdf: true });
        if (pdfEntry) {
            pdfEntry.pdfUrl = pdfUrl;
            await pdfEntry.save();
        } else {
            pdfEntry = new CalendarEvent({ title: "Official PDF", date: new Date(), isPdf: true, pdfUrl });
            await pdfEntry.save();
        }
        res.status(200).json({ message: "PDF Link Updated!", pdfUrl });
    } catch (error) {
        res.status(500).json({ message: "Error updating PDF." });
    }
});

module.exports = router;
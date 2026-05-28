const express = require('express');
const router = express.Router();

// --- MODELS ---
const Classroom = require('../models/Classroom');
const Subject = require('../models/Subject');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const CalendarEvent = require('../models/CalendarEvent'); 
const TimeTable = require('../models/TimeTable');
const Syllabus = require('../models/Syllabus');


// --- MIDDLEWARES ---
const { uploadCalendar, uploadSyllabus } = require('../middleware/cloudinaryConfig');
const { verifyToken } = require('../middleware/auth'); 

// ==========================================
// 1. ADD NEW CLASSROOM
// ==========================================
router.post('/classrooms', verifyToken, async (req, res) => {
    try {
        const { roomNumber, floor, status } = req.body; 
        const existingRoom = await Classroom.findOne({ roomNumber });
        if (existingRoom) return res.status(400).json({ message: "This Room Number already exists!" });

        const newRoom = new Classroom({ roomNumber, floor, status });
        await newRoom.save();
        res.status(201).json({ message: "Classroom added successfully!", classroom: newRoom });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error." });
    }
});

// ==========================================
// 2. GET ALL CLASSROOMS
// ==========================================
router.get('/classrooms', verifyToken, async (req, res) => {
    try {
        const classrooms = await Classroom.find().sort({ roomNumber: 1 });
        res.status(200).json(classrooms);
    } catch (error) {
        console.error("Error fetching classrooms:", error);
        res.status(500).json({ message: "Failed to fetch classrooms." });
    }
});

// ==========================================
// 3. UPDATE CLASSROOM (Status/Maintenance)
// ==========================================
router.put('/classrooms/:id', verifyToken, async (req, res) => {
    try {
        const updatedRoom = await Classroom.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true } 
        );
        
        if (!updatedRoom) {
            return res.status(404).json({ message: "Classroom not found!" });
        }
        
        res.status(200).json({ message: "Classroom updated successfully!", classroom: updatedRoom });
    } catch (error) {
        console.error("Error updating classroom:", error);
        res.status(500).json({ message: "Failed to update classroom." });
    }
});

// ==========================================
// 4. DELETE CLASSROOM
// ==========================================
router.delete('/classrooms/:id', verifyToken, async (req, res) => {
    try {
        const deletedRoom = await Classroom.findByIdAndDelete(req.params.id);
        
        if (!deletedRoom) {
            return res.status(404).json({ message: "Classroom not found!" });
        }

        res.status(200).json({ message: "Classroom deleted successfully!" });
    } catch (error) {
        console.error("Error deleting classroom:", error);
        res.status(500).json({ message: "Failed to delete classroom." });
    }
});

// ==========================================
// 5. ADD NEW SUBJECT
// ==========================================
router.post('/subjects', verifyToken, async (req, res) => {
    try {
        const { subjectCode, acronym, subjectName, credits, branch, semester } = req.body;

        const existingSubject = await Subject.findOne({ subjectCode, branch });
        if (existingSubject) {
            return res.status(400).json({ message: `Subject Code ${subjectCode} already exists for ${branch} branch!` });
        }

        const newSubject = new Subject({
            subjectCode, acronym, subjectName, credits, branch, semester
        });

        await newSubject.save();
        res.status(201).json({ message: "Subject added successfully!", subject: newSubject });
    } catch (error) {
        console.error("Error adding subject:", error);
        res.status(500).json({ message: "Internal Server Error while adding subject." });
    }
});

// ==========================================
//  6. BULK ADD SUBJECTS (FOR CSV UPLOAD)
// ==========================================
router.post('/subjects/bulk', verifyToken, async (req, res) => {
    try {
        const subjectsArray = req.body; 
        
        if (!subjectsArray || subjectsArray.length === 0) {
            return res.status(400).json({ message: "No valid data found in CSV." });
        }

        const inserted = await Subject.insertMany(subjectsArray, { ordered: false });
        
        res.status(201).json({ message: `${inserted.length} Subjects uploaded successfully!` });
    } catch (error) {
        console.error("Bulk Upload Error:", error);
        res.status(500).json({ message: "Upload completed with some errors. Duplicate subjects were skipped." });
    }
});

// ==========================================
// 7. GET ALL SUBJECTS (With Smart Filters)
// ==========================================
router.get('/subjects', verifyToken, async (req, res) => {
    try {
        const { branch, semester } = req.query; 
        
        let filter = {};
        if (branch && branch !== 'All') filter.branch = branch;
        if (semester && semester !== 'All') filter.semester = semester;

        const subjects = await Subject.find(filter).sort({ branch: 1, semester: 1, subjectCode: 1 });
        
        res.status(200).json(subjects);
    } catch (error) {
        console.error("Error fetching subjects:", error);
        res.status(500).json({ message: "Failed to fetch subjects." });
    }
});

// ==========================================
// 8. UPDATE SUBJECT
// ==========================================
router.put('/subjects/:id', verifyToken, async (req, res) => {
    try {
        const updatedSubject = await Subject.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true } 
        );
        
        if (!updatedSubject) {
            return res.status(404).json({ message: "Subject not found!" });
        }
        
        res.status(200).json({ message: "Subject updated successfully!", subject: updatedSubject });
    } catch (error) {
        if(error.code === 11000) {
            return res.status(400).json({ message: "This Subject Code is already used in this branch." });
        }
        console.error("Error updating subject:", error);
        res.status(500).json({ message: "Failed to update subject." });
    }
});

// ==========================================
// 9. DELETE SUBJECT
// ==========================================
router.delete('/subjects/:id', verifyToken, async (req, res) => {
    try {
        const deletedSubject = await Subject.findByIdAndDelete(req.params.id);
        
        if (!deletedSubject) {
            return res.status(404).json({ message: "Subject not found!" });
        }

        res.status(200).json({ message: "Subject deleted successfully!" });
    } catch (error) {
        console.error("Error deleting subject:", error);
        res.status(500).json({ message: "Failed to delete subject." });
    }
});

// ==========================================
// 10. GET ALL STUDENTS FOR ACADEMIC INCHARGE
// ==========================================
router.get('/students', verifyToken, async (req, res) => {
    try {
        const students = await Student.find({ isApproved: true })
            .select('-password') 
            .sort({ semester: 1, branch: 1, name: 1 });
            
        const studentIds = students.map(s => s._id);
        const allAttendanceRecords = await Attendance.find({ student: { $in: studentIds } });
        
        const formattedStudents = students.map(student => {
            
            const studentAtt = allAttendanceRecords.filter(a => a.student.toString() === student._id.toString());
            
            let totalClasses = studentAtt.length;
            let totalPresent = studentAtt.filter(a => a.status === 'Present').length;
            
            // Overall Percentage
            let overallAttendance = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;

            // Subject-wise Attendance calculation
            const subjectSummary = {};
            studentAtt.forEach(record => {
                if (!subjectSummary[record.subject]) {
                    subjectSummary[record.subject] = { total: 0, attended: 0 };
                }
                subjectSummary[record.subject].total += 1;
                if (record.status === 'Present') {
                    subjectSummary[record.subject].attended += 1;
                }
            });

            // Format for UI
            const subjectAttendance = Object.keys(subjectSummary).map(sub => {
                const subData = subjectSummary[sub];
                return {
                    subjectCode: sub,
                    subjectName: sub, 
                    total: subData.total,
                    attended: subData.attended,
                    percentage: Math.round((subData.attended / subData.total) * 100)
                };
            });

            return {
                _id: student._id,
                name: student.name,
                registrationNo: student.regNo || student.registrationNo || "N/A", 
                rollNo: student.rollNo || "N/A",
                branch: student.branch,
                semester: student.semester,
                email: student.email,
                mobile: student.mobile,
                fatherName: student.fathersName || "Not Provided", 
                motherName: student.mothersName || "Not Provided",
                parentMobile: student.parentMobile || "Not Provided",
                profilePic: student.profilePic || "",
                overallAttendance: overallAttendance, 
                subjectAttendance: subjectAttendance 
            };
        });

        res.status(200).json(formattedStudents);
    } catch (error) {
        console.error("Error fetching students directory:", error);
        res.status(500).json({ message: "Failed to fetch student directory." });
    }
});

// ==========================================
//  11. CALENDAR APIS (Events & PDF Upload)  
// ==========================================

// GET ALL CALENDAR EVENTS & PDF URL (No verifyToken so Public Page can access it)
router.get('/calendar', async (req, res) => {
    try {
        // Find actual events (where isPdf is false or undefined)
        const events = await CalendarEvent.find({ isPdf: { $ne: true } }).sort({ date: 1 });
        
        // Find the single document storing the PDF URL
        const pdfDoc = await CalendarEvent.findOne({ isPdf: true });
        
        res.status(200).json({
            events: events,
            pdfUrl: pdfDoc ? pdfDoc.pdfUrl : ""
        });
    } catch (error) {
        console.error("Error fetching calendar:", error);
        res.status(500).json({ message: "Failed to fetch calendar." });
    }
});

// ADD NEW CALENDAR EVENT (Incharge Only)
router.post('/calendar', verifyToken, async (req, res) => {
    try {
        const newEvent = new CalendarEvent({ ...req.body, isPdf: false });
        await newEvent.save();
        res.status(201).json({ message: "Event added successfully!", event: newEvent });
    } catch (error) {
        res.status(500).json({ message: "Failed to add event." });
    }
});

// UPLOAD CALENDAR PDF (Cloudinary)
router.post('/calendar/upload-pdf', verifyToken, uploadCalendar.single('calendarPdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No PDF file received." });
        }

        // Check if a PDF document already exists
        let pdfDoc = await CalendarEvent.findOne({ isPdf: true });
        
        if (!pdfDoc) {
            // Create first time
            pdfDoc = new CalendarEvent({ 
                title: "Official Academic Calendar PDF", 
                date: new Date(), 
                isPdf: true, 
                pdfUrl: req.file.path 
            });
        } else {
            // Update existing URL
            pdfDoc.pdfUrl = req.file.path;
        }
        
        await pdfDoc.save();

        res.status(200).json({ message: "PDF uploaded successfully!", pdfUrl: pdfDoc.pdfUrl });
    } catch (error) {
        console.error("PDF Upload Error:", error);
        res.status(500).json({ message: "Failed to upload PDF." });
    }
});

// DELETE CALENDAR PDF (Cloudinary) - MUST BE ABOVE /:id ROUTE
router.delete('/calendar/pdf', verifyToken, async (req, res) => {
    try {
        const pdfDoc = await CalendarEvent.findOne({ isPdf: true });
        if (pdfDoc) {
            // Hum simply URL ko empty kar rahe hain
            pdfDoc.pdfUrl = "";
            await pdfDoc.save();
        }
        res.status(200).json({ message: "Official PDF removed successfully!" });
    } catch (error) {
        console.error("PDF Delete Error:", error);
        res.status(500).json({ message: "Failed to delete PDF." });
    }
});

// DELETE CALENDAR EVENT
router.delete('/calendar/:id', verifyToken, async (req, res) => {
    try {
        await CalendarEvent.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Event deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete event." });
    }
});
//  BULK ADD CALENDAR EVENTS (CSV)
router.post('/calendar/bulk', verifyToken, async (req, res) => {
    try {
        const eventsArray = req.body; 
        if (!eventsArray || eventsArray.length === 0) {
            return res.status(400).json({ message: "No valid data found." });
        }
        const formattedEvents = eventsArray.map(ev => ({ ...ev, isPdf: false }));
        await CalendarEvent.insertMany(formattedEvents, { ordered: false });
        res.status(201).json({ message: `${formattedEvents.length} Events uploaded successfully!` });
    } catch (error) {
        console.error("Bulk Upload Error:", error);
        res.status(500).json({ message: "Failed to upload bulk events." });
    }
});

// ==========================================
//  12.TIMETABLE APIS (Save & Fetch)
// ==========================================

// GET TIMETABLE
router.get('/timetable', verifyToken, async (req, res) => {
    try {
        const data = await TimeTable.find();
        
        // Frontend format me convert karke bhej rahe hain
        const formattedData = data.map(t => ({
            id: t._id,
            branch: t.department,
            semester: t.semester,
            day: t.day,
            periodId: t.periodId,
            subjectId: t.subject ? t.subject : "GAP",
            roomId: "", // ID zaroori nahi, roomNumber main hai
            roomNumber: t.roomNumber,
            type: t.type
        }));
        
        res.status(200).json(formattedData);
    } catch (error) {
        console.error("Fetch Timetable Error:", error);
        res.status(500).json({ message: "Failed to fetch timetable." });
    }
});

// SAVE TIMETABLE STRUCTURE
router.post('/timetable', verifyToken, async (req, res) => {
    try {
        const { timetable } = req.body;
        
        if (!timetable || !Array.isArray(timetable)) {
            return res.status(400).json({ message: "Invalid timetable data." });
        }

        // Purana timetable clear kar rahe hain taaki naya update ho sake
        await TimeTable.deleteMany({});
        
        // Frontend data ko DB model format me map kar rahe hain
        const dbData = timetable.map(item => {
            let obj = {
                department: item.branch,
                semester: item.semester,
                day: item.day,
                periodId: item.periodId,
                roomNumber: item.roomNumber,
                type: item.type
            };
            
            // Agar GAP/Library nahi hai tabhi subject ID daalo
            if (item.subjectId && item.subjectId !== "GAP") {
                obj.subject = item.subjectId;
            }
            
            return obj;
        });

        await TimeTable.insertMany(dbData);
        res.status(200).json({ message: "Timetable saved successfully!" });
    } catch (error) {
        console.error("Save Timetable Error:", error);
        res.status(500).json({ message: "Failed to save timetable." });
    }
});

// 13. GET ALL SYLLABI (For both Admin & Student)
router.get('/syllabus',async (req, res) => {
    try {
        const syllabi = await Syllabus.find().sort({ branch: 1, semester: 1 });
        res.status(200).json(syllabi);
    } catch (error) {
        console.error("Error fetching syllabi:", error);
        res.status(500).json({ message: "Failed to fetch syllabi." });
    }
});

// 14. UPLOAD NEW SYLLABUS (Academic Incharge Only)
router.post('/syllabus/upload', verifyToken, uploadSyllabus.single('syllabusPdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No PDF file received." });
        }

        const { branch, semester } = req.body;
        const uploadedById = req.user ? (req.user.id || req.user._id) : (req.userId || null);

        let existingSyllabus = await Syllabus.findOne({ branch, semester });

        if (existingSyllabus) {
            existingSyllabus.fileUrl = req.file.path;
            if (uploadedById) existingSyllabus.uploadedBy = uploadedById;
            await existingSyllabus.save();
            return res.status(200).json({ message: "Syllabus updated successfully!", syllabus: existingSyllabus });
        }

        const newSyllabus = new Syllabus({
            branch,
            semester,
            fileUrl: req.file.path,
            uploadedBy: uploadedById // Safe ID
        });

        await newSyllabus.save();
        res.status(201).json({ message: "Syllabus uploaded successfully!", syllabus: newSyllabus });

    } catch (error) {
        console.error("Syllabus Upload Error Detail:", error.message); // <-- Ye terminal me asli error batayega
        res.status(500).json({ message: "Failed to upload syllabus. " + error.message });
    }
});

// 15. DELETE SYLLABUS
router.delete('/syllabus/:id', verifyToken, async (req, res) => {
    try {
        const deletedSyllabus = await Syllabus.findByIdAndDelete(req.params.id);
        
        if (!deletedSyllabus) {
            return res.status(404).json({ message: "Syllabus not found!" });
        }

        // Note: Tum chaho toh yahan Cloudinary se bhi file delete karne ka logic laga sakte ho
        
        res.status(200).json({ message: "Syllabus deleted successfully!" });
    } catch (error) {
        console.error("Syllabus Delete Error:", error);
        res.status(500).json({ message: "Failed to delete syllabus." });
    }
});


module.exports = router;
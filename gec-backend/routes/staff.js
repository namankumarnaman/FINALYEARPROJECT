const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); 
const { verifyPrincipal, verifyToken } = require('../middleware/auth'); 
const Faculty = require('../models/Faculty');
const Library = require('../models/Library');
const Hostel = require('../models/Hostel');

// -----------------------------------------------------------------------------
// 1. CREATE ACCOUNTS (Only Principal can do this)
// -----------------------------------------------------------------------------
router.post('/create', verifyPrincipal, async (req, res) => {
    try {
        const { name, empId, email, department, role, password, additionalRoles, secondaryDepartment } = req.body;

        const existsInFaculty = await Faculty.findOne({ $or: [{ email }, { empId }] });
        const existsInLibrary = await Library.findOne({ $or: [{ email }, { empId }] });
        const existsInHostel = await Hostel.findOne({ $or: [{ email }, { empId }] });

        if (existsInFaculty || existsInLibrary || existsInHostel) {
            return res.status(400).json({ message: "Employee ID or Email already exists in the system." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const newRecord = { 
            name, 
            empId, 
            email, 
            department, 
            role, 
            password: hashedPassword,
            additionalRoles: additionalRoles || [],
            secondaryDepartment: secondaryDepartment || "" 
        };

        if (['faculty', 'hod', 'academic_incharge', 'technical_assistant'].includes(role)) {
            await new Faculty(newRecord).save(); 
        } else if (role === 'library') {
            await new Library(newRecord).save(); 
        } else if (role === 'hostel') {
            await new Hostel(newRecord).save();  
        } else {
            return res.status(400).json({ message: "Invalid role specified." });
        }

        res.status(201).json({ message: `${role.toUpperCase()} account created successfully.` });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 2. GET ALL STAFF (Requires Login - For Principal/Admin Panels)
// -----------------------------------------------------------------------------
router.get('/all', verifyToken, async (req, res) => {
    try {
        const faculties = await Faculty.find().select('-password');
        const libraries = await Library.find().select('-password');
        const hostels = await Hostel.find().select('-password');

        const combinedStaffList = [...faculties, ...libraries, ...hostels];
        res.status(200).json(combinedStaffList);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 3. GET PUBLIC FACULTY DATA (NO LOGIN REQUIRED - For Public Website)
// What it does: Sends ONLY HODs and Faculty to the public Departments page.
// -----------------------------------------------------------------------------
router.get('/public/faculty', async (req, res) => {
    try {
        // Find only staff in the Faculty table whose role is strictly 'faculty' or 'hod'
        const academicStaff = await Faculty.find({
            role: { $in: ['faculty', 'hod'] }
        }).select('-password');

        res.status(200).json(academicStaff);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 4. DELETE STAFF (Only Principal can do this)
// -----------------------------------------------------------------------------
router.delete('/delete/:id', verifyPrincipal, async (req, res) => {
    try {
        const { id } = req.params;
        
        let deleted = await Faculty.findByIdAndDelete(id);
        if (!deleted) deleted = await Library.findByIdAndDelete(id);
        if (!deleted) deleted = await Hostel.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Account not found." });
        }

        res.status(200).json({ message: "Account deleted successfully from the database." });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 5. UPDATE STAFF (Only Principal can do this)
// -----------------------------------------------------------------------------
router.put('/update/:id', verifyPrincipal, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, department, role, additionalRoles, secondaryDepartment } = req.body;

        let updated = await Faculty.findByIdAndUpdate(
            id, 
            { name, email, department, role, additionalRoles, secondaryDepartment }, 
            { new: true } 
        ).select('-password');

        if (!updated) {
            updated = await Library.findByIdAndUpdate(id, { name, email, department, role }, { new: true }).select('-password');
        }
        
        if (!updated) {
            updated = await Hostel.findByIdAndUpdate(id, { name, email, department, role }, { new: true }).select('-password');
        }

        if (!updated) return res.status(404).json({ message: "Staff account not found." });

        res.status(200).json({ message: "Account updated successfully.", staff: updated });
    } catch (error) {
        if(error.code === 11000) {
            return res.status(400).json({ message: "Email already in use by another account." });
        }
        res.status(500).json({ message: "Server error during update", error: error.message });
    }
});

module.exports = router;
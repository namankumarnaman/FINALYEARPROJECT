const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { verifyPrincipal, verifyToken } = require('../middleware/auth');
const Marks = require('../models/Marks');

// CLOUDINARY IMPORTS
const { uploadProfile, cloudinary } = require('../middleware/cloudinaryConfig');

// -----------------------------------------------------------------------------
// 1. GET ALL APPROVED STUDENTS
// -----------------------------------------------------------------------------
router.get('/approved', async (req, res) => {
    try {
        const students = await Student.find({ isApproved: true })
            .select('-password')
            .sort({ semester: 1, regNo: 1 });

        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error fetching students", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 2. GET PENDING STUDENTS
// -----------------------------------------------------------------------------
router.get('/pending', verifyToken, async (req, res) => {
    try {
        const { branch } = req.query;
        let query = { isApproved: false };

        if (branch && branch !== 'All') {
            if (branch === 'CE' || branch === 'CECA') {
                query.branch = { $in: ['CE', 'CECA'] };
            } else {
                query.branch = branch;
            }
        }

        const students = await Student.find(query).select('-password').sort({ createdAt: -1 });
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error fetching pending students", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 3. APPROVE STUDENT
// -----------------------------------------------------------------------------
router.put('/approve/:id', verifyToken, async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { isApproved: true },
            { returnDocument: 'after' }
        );
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.status(200).json({ message: "Student approved successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Error approving student", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 4. REJECT STUDENT
// -----------------------------------------------------------------------------
router.delete('/reject/:id', verifyToken, async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.status(200).json({ message: "Application rejected and data removed." });
    } catch (error) {
        res.status(500).json({ message: "Error rejecting student", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 5. DELETE APPROVED STUDENT
// -----------------------------------------------------------------------------
router.delete('/delete/:id', verifyToken, async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.status(200).json({ message: "Student deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: "Error deleting student", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// GET MARKS FOR STUDENT
// -----------------------------------------------------------------------------
router.get('/marks/student/:id', verifyToken, async (req, res) => {
    try {
        const marks = await Marks.find({ student: req.params.id });
        res.status(200).json(marks);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch marks" });
    }
});

// -----------------------------------------------------------------------------
// UPDATE MEDICAL LEAVE
// -----------------------------------------------------------------------------
router.put('/student/medical-leave/:id', verifyToken, async (req, res) => {
    try {
        const { medicalLeave } = req.body;
        if (medicalLeave > 15 || medicalLeave < 0) {
            return res.status(400).json({ message: "Medical leave must be between 0% and 15%" });
        }
        await Student.findByIdAndUpdate(req.params.id, { medicalLeave: medicalLeave });
        res.status(200).json({ message: "Medical leave approved successfully!" });
    } catch (err) {
        res.status(500).json({ error: "Failed to update medical leave" });
    }
});

// -----------------------------------------------------------------------------
// GET STUDENT PROFILE & DYNAMIC RANK (YAHI SINGLE API HONI CHAHIYE)
// -----------------------------------------------------------------------------
router.get('/profile', verifyToken, async (req, res) => {
    try {
        // 1. Current student ki details fetch karo
        const student = await Student.findById(req.user.id).select('-password');
        if (!student) {
            return res.status(404).json({ message: "Student not found." });
        }

        // 2. DYNAMIC RANK CALCULATION
        const peers = await Student.find({
            branch: student.branch,
            semester: student.semester,
            isApproved: true // Sirf approved bacchon me rank calculate hogi
        }).select('_id cgpa');

        // Sabhi CGPA ko Number banakar Highest se Lowest sort karo
        const sortedPeers = peers
            .map(p => ({ 
                _id: p._id.toString(), 
                cgpa: parseFloat(p.cgpa) || 0 
            }))
            .sort((a, b) => b.cgpa - a.cgpa); 

        const totalStudentsInClass = sortedPeers.length;

        // Rank nikalo
        let rank = "-";
        const studentCgpa = parseFloat(student.cgpa) || 0;
        
        if (studentCgpa > 0) {
            const studentIndex = sortedPeers.findIndex(p => p._id === student._id.toString());
            rank = studentIndex !== -1 ? studentIndex + 1 : "-";
        }

        // Student data ke sath rank aur total students merge karke frontend ko bhejo
        const studentData = {
            ...student.toObject(),
            rank: rank,
            totalStudentsInClass: totalStudentsInClass
        };

        res.status(200).json(studentData);
    } catch (error) {
        res.status(500).json({ message: "Error fetching profile", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// UPDATE STUDENT PROFILE 
// -----------------------------------------------------------------------------
router.put('/update-profile', verifyToken, async (req, res) => {
    try {
        const { rollNo, email, mobile, semester, cgpa, fathersName, mothersName, parentMobile, address } = req.body;

        const updateFields = {};
        if (rollNo) updateFields.rollNo = rollNo;
        if (email) updateFields.email = email;
        if (mobile) updateFields.mobile = mobile;
        if (semester) updateFields.semester = semester;
        if (cgpa) updateFields.cgpa = cgpa;
        if (fathersName) updateFields.fathersName = fathersName;
        if (mothersName) updateFields.mothersName = mothersName;
        if (parentMobile) updateFields.parentMobile = parentMobile;
        if (address) updateFields.address = address;

        const updatedStudent = await Student.findByIdAndUpdate(
            req.user.id,
            { $set: updateFields },
            { returnDocument: 'after', runValidators: true }
        ).select('-password');

        if (!updatedStudent) {
            return res.status(404).json({ message: "Student not found." });
        }

        res.status(200).json({ message: "Profile updated successfully!", student: updatedStudent });
    } catch (error) {
        res.status(500).json({ message: "Error updating profile", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// UPLOAD PROFILE PHOTO 
// -----------------------------------------------------------------------------
router.post('/upload-photo', verifyToken, uploadProfile.single('profilePic'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No image file provided." });

        const photoUrl = req.file.path; // Cloudinary URL
        const student = await Student.findById(req.user.id);

        if (!student) return res.status(404).json({ message: "Student not found." });

        // If old photo exists in Cloudinary, delete it
        if (student.profilePic && student.profilePic.includes('cloudinary.com')) {
            try {
                const urlParts = student.profilePic.split('/');
                const publicId = urlParts.slice(-1)[0].split('.')[0]; // Extract public ID
                await cloudinary.uploader.destroy(`gec_sheohar/profiles/${publicId}`);
            } catch (e) { console.log("Could not delete old photo from Cloudinary"); }
        }

        student.profilePic = photoUrl;
        await student.save();

        res.status(200).json({ message: "Profile photo updated!", profilePic: photoUrl });
    } catch (error) {
        res.status(500).json({ message: "Error uploading photo", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// DELETE PROFILE PHOTO 
// -----------------------------------------------------------------------------
router.delete('/delete-photo', verifyToken, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id);
        if (!student) return res.status(404).json({ message: "Student not found." });
        
        if (student.profilePic && student.profilePic.includes('cloudinary.com')) {
            try {
                const urlParts = student.profilePic.split('/');
                const publicId = urlParts.slice(-1)[0].split('.')[0]; // Extract public ID
                await cloudinary.uploader.destroy(`gec_sheohar/profiles/${publicId}`);
            } catch (e) { console.log("Could not delete photo from Cloudinary"); }
            
            student.profilePic = ""; 
            await student.save();
        }

        res.status(200).json({ message: "Profile photo removed successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting photo", error: error.message });
    }
});

module.exports = router;
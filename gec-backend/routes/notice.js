const express = require('express');
const router = express.Router();
const multer = require('multer');
const Notice = require('../models/Notice');
const SubjectAllocation = require('../models/SubjectAllocation');
const Student = require('../models/Student');
const { verifyToken } = require('../middleware/auth');

// Import cloudinary configuration
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary } = require('../middleware/cloudinaryConfig'); 

// Configuration for Notice Documents
const noticeStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
        // Extract extension and sanitize file name
        const ext = file.originalname.split('.').pop().toLowerCase();
        const name = file.originalname.split('.')[0].replace(/[^a-zA-Z0-9]/g, "_"); 
        
        // Treat PDF as a 'raw' file so it opens natively in the browser
        if (ext === 'pdf') {
            return {
                folder: 'gec_sheohar_notices',
                resource_type: 'raw', 
                public_id: `notice-${name}-${Date.now()}.${ext}` // Extension is strictly required for raw files
            };
        }

        // For images (jpg, png, etc.)
        return {
            folder: 'gec_sheohar_notices',
            resource_type: 'auto', 
            public_id: `notice-${name}-${Date.now()}`
        };
    }
});
const upload = multer({ storage: noticeStorage });

// 1. PUBLISH NOTICE
router.post('/publish', verifyToken, upload.single('pdfFile'), async (req, res) => {
    try {
        const { title, description, category, audience, department, issuedByRole, isNewBadge } = req.body;

        const newNotice = new Notice({
            title,
            description,
            category: category || 'Notice',
            audience,
            department: department || 'Global',
            issuedByRole: issuedByRole || 'Principal',
            publishedBy: req.user.id,
            isNewBadge: isNewBadge === 'true', 
            fileUrl: req.file ? req.file.path : null 
        });

        await newNotice.save();
        res.status(201).json({ message: "Notice published successfully", notice: newNotice });
    } catch (error) {
        console.error("Publish Error:", error);
        res.status(500).json({ message: "Failed to publish notice", error: error.message });
    }
});

// 2. FETCH PUBLIC NOTICES
router.get('/public', async (req, res) => {
    try {
        const notices = await Notice.find({ audience: 'Public' }).sort({ date: -1 });
        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch public notices" });
    }
});

// 3. FETCH ALL (Principal Dashboard)
router.get('/all', verifyToken, async (req, res) => {
    try {
        const notices = await Notice.find({ publishedBy: req.user.id })
            .populate('publishedBy', 'name role')
            .sort({ date: -1 });
        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch notices" });
    }
});

// 4. FETCH HOD NOTICES
router.get(['/hod', '/hod/:dept'], verifyToken, async (req, res) => {
    try {
        const dept = req.params.dept || req.user.department;
        const notices = await Notice.find({
            $or: [
                { department: 'Global', audience: { $in: ['Public', 'All Campus', 'HODs', dept] } },
                { department: dept, issuedByRole: 'HOD' }
            ]
        }).populate('publishedBy', 'name role').sort({ date: -1 });
        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch HOD notices" });
    }
});

// 5. FETCH FACULTY NOTICES
router.get('/faculty', verifyToken, async (req, res) => {
    try {
        const facultyDept = req.user.department;
        const facultyId = req.user.id;
        let teachingBranches = [];
        try {
            const allocations = await SubjectAllocation.find({ faculty: facultyId, status: 'Accepted' });
            teachingBranches = allocations.map(a => a.branch);
        } catch (e) { }

        const notices = await Notice.find({
            $or: [
                { department: 'Global', audience: { $in: ['Public', 'All Campus', 'All Faculty', facultyDept] } },
                { department: facultyDept, issuedByRole: 'HOD', audience: { $in: ['Department Wide', 'All Faculty', 'Core Faculty Only'] } },
                { department: { $in: teachingBranches }, issuedByRole: 'HOD', audience: { $in: ['Department Wide', 'All Faculty', 'Cross-Assigned Faculty Only'] } }
            ]
        }).populate('publishedBy', 'name role').sort({ date: -1 });
        res.status(200).json(notices);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch notices" });
    }
});

// 6. FETCH STUDENT NOTICES
router.get('/student', verifyToken, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id);
        if (!student) return res.status(404).json({ message: "Student not found" });

        const notices = await Notice.find({
            $or: [
                { department: 'Global', audience: { $in: ['Public', 'All Campus', 'All Students', student.branch] } },
                { department: student.branch, audience: { $in: ['Department Wide', 'Students Only'] } }
            ]
        }).populate('publishedBy', 'name role').sort({ date: -1 });
        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch student notices" });
    }
});

// 7. FETCH STAFF NOTICES
router.get('/staff', verifyToken, async (req, res) => {
    try {
        const notices = await Notice.find({
            department: 'Global',
            audience: { $in: ['Public', 'All Campus', 'All Staff', 'Library'] }
        }).populate('publishedBy', 'name role').sort({ date: -1 });
        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch staff notices" });
    }
});

// 8. DELETE NOTICE
router.delete('/delete/:id', verifyToken, async (req, res) => {
    try {
        const noticeToDelete = await Notice.findOne({
            _id: req.params.id,
            publishedBy: req.user.id
        });

        if (!noticeToDelete) {
            return res.status(403).json({ message: "Unauthorized or notice not found" });
        }

        if (noticeToDelete.fileUrl) {
            try {
                // Extract public ID properly including folder
                const urlParts = noticeToDelete.fileUrl.split('/');
                const fileNameWithExt = urlParts.pop();
                const folderName = urlParts.pop();
                const fileName = fileNameWithExt.split('.')[0];
                const publicId = `${folderName}/${fileName}`;
                
                // Destroy as raw first (for PDFs), then fallback to image
                await cloudinary.uploader.destroy(`${folderName}/${fileNameWithExt}`, { resource_type: 'raw' });
                await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
            } catch (e) { 
                console.log("Cloudinary cleanup error:", e); 
            }
        }

        await Notice.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Notice deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete notice", error: error.message });
    }
});

module.exports = router;
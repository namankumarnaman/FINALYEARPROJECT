const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const StudyMaterial = require('../models/StudyMaterial');
const SubjectAllocation = require('../models/SubjectAllocation');

// CLOUDINARY IMPORTS
const { uploadMaterials, cloudinary } = require('../middleware/cloudinaryConfig');

// 1. Upload Material to Cloudinary
router.post('/upload', verifyToken, uploadMaterials.single('file'), async (req, res) => {
    try {
        const { classData, title, description, documentType } = req.body;

        const allocation = await SubjectAllocation.findById(classData).populate('subject');
        if (!allocation) return res.status(404).json({ message: "Class not found" });

        const fileUrl = req.file ? req.file.path : null; // Cloudinary URL

        const newMaterial = new StudyMaterial({
            faculty: req.user.id,
            classData,
            branch: allocation.branch,
            semester: allocation.semester,
            subjectName: allocation.subject.subjectName,
            title,
            description,
            fileUrl,
            documentType: documentType || 'Notes'
        });

        await newMaterial.save();
        res.status(201).json({ message: "Uploaded successfully", material: newMaterial });
    } catch (error) {
        res.status(500).json({ message: error.message || "Upload failed" });
    }
});

// 2. Get Faculty's Uploaded Materials
router.get('/my-uploaded', verifyToken, async (req, res) => {
    try {
        const materials = await StudyMaterial.find({ faculty: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(materials);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch materials" });
    }
});

// 3. Delete Material from Cloudinary
router.delete('/delete/:id', verifyToken, async (req, res) => {
    try {
        const material = await StudyMaterial.findOneAndDelete({ _id: req.params.id, faculty: req.user.id });
        if (material && material.fileUrl && material.fileUrl.includes('cloudinary.com')) {
            try {
                const urlParts = material.fileUrl.split('/');
                const publicId = urlParts.slice(-1)[0].split('.')[0]; // Extract public ID
                await cloudinary.uploader.destroy(`gec_sheohar/materials/${publicId}`, { resource_type: 'raw' });
            } catch (e) { console.log("Could not delete material from Cloudinary"); }
        }
        res.status(200).json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
});

// 4. STUDENT ROUTE: GET MATERIALS BY BRANCH & SEMESTER (NEW ROUTE) 👇
router.get('/student-materials', verifyToken, async (req, res) => {
    try {
        // Token ki jagah direct frontend params se data read karna
        let { branch, semester } = req.query;

        if (!branch || !semester) {
            return res.status(400).json({ message: "Branch and semester are required" });
        }

        // Bracket '()' waghera escape karne ke liye regex taaki CSE(DS) match ho sake
        const escapeRegex = (string) => string.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
        const branchRegex = new RegExp(`^${escapeRegex(branch.trim())}$`, 'i');
        const semRegex = new RegExp(`^${semester.trim()}$`, 'i');

        // Database me search karna
        const materials = await StudyMaterial.find({
            branch: branchRegex,
            semester: semRegex
        })
            .populate('faculty', 'name') // Faculty ka naam get karne ke liye
            .sort({ createdAt: -1 });

        res.status(200).json(materials);
    } catch (err) {
        console.error("Student Materials Error:", err);
        res.status(500).json({ message: "Failed to fetch student materials" });
    }
});

module.exports = router;
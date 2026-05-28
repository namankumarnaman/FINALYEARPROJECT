const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Principal = require('../models/Principal');
const { verifyPrincipal } = require('../middleware/auth');

// CLOUDINARY IMPORTS
const { uploadProfile, cloudinary } = require('../middleware/cloudinaryConfig');

// -----------------------------------------------------------------------------
// 1. GET PROFILE DATA: Fetches the Principal's details for the dashboard
// -----------------------------------------------------------------------------
router.get('/profile', verifyPrincipal, async (req, res) => {
    try {
        // Find the Principal by ID (provided by the token)
        // '.select('-password')' ensures the encrypted password is never sent to the frontend
        const profile = await Principal.findById(req.user.id).select('-password'); 
        if (!profile) return res.status(404).json({ message: "Profile not found" });
        
        res.status(200).json(profile);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});

// -----------------------------------------------------------------------------
// 2. UPDATE PROFILE: Updates personal details and handles profile picture uploads
// -----------------------------------------------------------------------------
router.put('/profile', verifyPrincipal, uploadProfile.single('profilePicture'), async (req, res) => {
    try {
        const { name, mobile, qualification, joiningDate, email, empId, logAction } = req.body;
        
        // Prepare the data object for updating
        const updateData = { name, mobile, qualification, joiningDate, email, empId };

        // If a new image was uploaded, add its Cloudinary URL to the update object
        if (req.file) {
            // Delete old photo from Cloudinary if exists
            const principal = await Principal.findById(req.user.id);
            if (principal && principal.profilePicUrl && principal.profilePicUrl.includes('cloudinary.com')) {
                try {
                    const urlParts = principal.profilePicUrl.split('/');
                    const publicId = urlParts.slice(-1)[0].split('.')[0];
                    await cloudinary.uploader.destroy(`gec_sheohar/profiles/${publicId}`);
                } catch (e) { console.log("Could not delete old photo"); }
            }
            
            updateData.profilePicUrl = req.file.path; // Cloudinary URL
        }

        // Apply updates to the database
        const updatedProfile = await Principal.findByIdAndUpdate(
            req.user.id,
            { 
                $set: updateData,
                // If the frontend sends a 'logAction', add it to the activity logs array
                ...(logAction && { $push: { activityLogs: { action: logAction, date: new Date() } } })
            },
            { new: true } // Returns the updated document instead of the old one
        ).select('-password');

        res.status(200).json({ message: "Profile updated successfully!", profile: updatedProfile });
    } catch (error) {
        // Check for duplicate errors (e.g., if the new Email is already used by someone else)
        if(error.code === 11000) {
            return res.status(400).json({ message: "Email or Employee ID already exists!" });
        }
        res.status(500).json({ message: "Failed to update profile", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 3. CHANGE PASSWORD: Securely updates the Principal's login password
// -----------------------------------------------------------------------------
router.put('/change-password', verifyPrincipal, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Step 1: Find the Principal in the database
        const principal = await Principal.findById(req.user.id);
        if (!principal) return res.status(404).json({ message: "User not found" });

        // Step 2: Compare the 'Current Password' entered with the one saved in DB
        const isMatch = await bcrypt.compare(currentPassword, principal.password);
        if (!isMatch) return res.status(400).json({ message: "Incorrect current password! Please try again." });

        // Step 3: Hash the 'New Password' before saving it for maximum security
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Step 4: Update the password and add a record to the activity log
        principal.password = hashedPassword;
        principal.activityLogs.push({ action: "Password changed successfully", date: new Date() });
        
        await principal.save();

        res.status(200).json({ message: "Password updated successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Failed to change password", error: error.message });
    }
});

module.exports = router;
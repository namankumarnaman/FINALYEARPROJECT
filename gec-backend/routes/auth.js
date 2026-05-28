const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken'); 
const multer = require('multer'); 

const { verifyToken } = require('../middleware/auth'); 

// CLOUDINARY IMPORTS
const { uploadProfile, cloudinary } = require('../middleware/cloudinaryConfig');

// CSV upload to memory (temporary)
const uploadCSV = multer({ storage: multer.memoryStorage() });

const Student = require('../models/Student');
const Principal = require('../models/Principal');
const Faculty = require('../models/Faculty');
const Library = require('../models/Library');
const Hostel = require('../models/Hostel');

const getUserModel = (role) => {
    switch (role) {
        case 'student': return Student;
        case 'principal': return Principal;
        case 'library': return Library;
        case 'hostel': return Hostel;
        case 'faculty':
        case 'hod':
        case 'academic_incharge': return Faculty; 
        default: return Faculty; 
    }
};

// -----------------------------------------------------------------------------
// 1. USER REGISTRATION
// -----------------------------------------------------------------------------
router.post('/register', async (req, res) => {
    try {
        const { name, regNo, empId, email, mobile, dob, branch, department, semester, session, gender, accommodation, role, password } = req.body;

        let existingStudent = await Student.findOne({ email });
        let existingFaculty = await Faculty.findOne({ email });
        if (existingStudent || existingFaculty) return res.status(400).json({ message: "Email already exists!" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        if (role === 'student') {
            const newStudent = new Student({
                name, regNo, email, mobile, dob, branch, semester, session, gender, accommodation, 
                password: hashedPassword, isApproved: false 
            });
            await newStudent.save();
        } else if (role === 'principal') {
            const newPrincipal = new Principal({ name, empId, email, department, role, password: hashedPassword });
            await newPrincipal.save();
        } else {
            const newFaculty = new Faculty({ name, empId, email, department, role, password: hashedPassword });
            await newFaculty.save();
        }
        res.status(201).json({ message: "Account registered successfully." });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 2. BULK STUDENT REGISTRATION (CSV UPLOAD - Updated for 14 Columns)
// -----------------------------------------------------------------------------
router.post('/bulk-register-students', verifyToken, uploadCSV.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });
        
        // Read from memory buffer instead of disk
        const fileContent = req.file.buffer.toString('utf8');
        const lines = fileContent.split('\n');
        
        let newStudentsAdded = 0;
        let existingStudentsSkipped = 0;
        let skippedDetails = []; // 🌟 Naya array to track exactly which ID was duplicate

        const salt = await bcrypt.genSalt(10);
        const defaultPasswordHash = await bcrypt.hash("Student@1234", salt);

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].replace(/\r/g, '').trim(); 
            if (!line) continue;
            
            const delimiter = line.includes('\t') ? '\t' : ',';
            const rowData = line.split(delimiter);
            
            //  14 COLUMNS EXACT FORMAT
            const [name, rollNo, regNo, email, mobile, dob, branch, semester, session, gender, fathersName, mothersName, parentMobile, address] = rowData;
            
            if (name && email && rollNo) {
                let cleanEmail = email.trim().toLowerCase();
                let cleanRollNo = rollNo.trim();
                let finalRegNo = (regNo && regNo.trim() !== "" && regNo.trim().toUpperCase() !== "N/A") ? regNo.trim() : cleanRollNo;

                // Check duplicate by Email OR RegNo OR RollNo
                let existingStudent = await Student.findOne({ 
                    $or: [{ email: cleanEmail }, { regNo: finalRegNo }, { rollNo: cleanRollNo }] 
                });

                if (existingStudent) {
                    existingStudentsSkipped++;
                    // Find exactly what was duplicate
                    let conflictReason = "";
                    if (existingStudent.email === cleanEmail) conflictReason = cleanEmail;
                    else if (existingStudent.regNo === finalRegNo) conflictReason = finalRegNo;
                    else conflictReason = cleanRollNo;
                    
                    skippedDetails.push(conflictReason);
                } else {
                    let cleanSemester = semester ? semester.replace(/\D/g, '') : "1";
                    if (!cleanSemester) cleanSemester = "1";

                    const newStudent = new Student({
                        name: name.trim(),
                        email: cleanEmail,
                        mobile: mobile ? mobile.trim() : "N/A",
                        dob: dob ? dob.trim() : "01-01-2000",
                        branch: branch ? branch.trim() : "Not Assigned",
                        semester: cleanSemester,
                        session: session ? session.trim() : "2024-2028",
                        gender: gender ? gender.trim() : "Other",
                        
                        // 🌟 Naye Family aur Address Fields
                        fathersName: fathersName ? fathersName.trim() : "",
                        mothersName: mothersName ? mothersName.trim() : "",
                        parentMobile: parentMobile ? parentMobile.trim() : "",
                        address: address ? address.replace(/"/g, '').trim() : "", // Removes accidental quotes from CSV
                        
                        accommodation: "Day Scholar", 
                        rollNo: cleanRollNo,
                        regNo: finalRegNo, 
                        password: defaultPasswordHash, 
                        isApproved: true 
                    });
                    await newStudent.save();
                    newStudentsAdded++;
                }
            }
        }
        
        // File automatically cleaned from memory, no need to delete
        res.status(200).json({ 
            message: `Success! ${newStudentsAdded} new students added. ${existingStudentsSkipped} skipped.`,
            skippedIDs: skippedDetails 
        });
    } catch (error) {
        // No need to delete from memory storage
        console.error("Bulk Upload Error:", error);
        res.status(500).json({ message: "Error processing CSV file. Please ensure correct 14-column format without commas inside the data.", error: error.message });
    }
});

// -----------------------------------------------------------------------------
// 3. UNIVERSAL SMART LOGIN
// -----------------------------------------------------------------------------
router.post('/login', async (req, res) => {
    try {
        const { email: loginId, password } = req.body;
        let user = null;
        let isStaff = false;
        let actualRole = ""; 

        user = await Student.findOne({ $or: [{ email: loginId }, { regNo: loginId }] });
        if (user) actualRole = "student";

        if (!user) {
            isStaff = true;
            user = await Principal.findOne({ $or: [{ email: loginId }, { empId: loginId }] });
            if (user) actualRole = "principal"; 
            if (!user) { user = await Faculty.findOne({ $or: [{ email: loginId }, { empId: loginId }] }); if (user) actualRole = user.role || "faculty"; }
            if (!user) { user = await Library.findOne({ $or: [{ email: loginId }, { empId: loginId }] }); if (user) actualRole = "library"; }
            if (!user) { user = await Hostel.findOne({ $or: [{ email: loginId }, { empId: loginId }] }); if (user) actualRole = "hostel"; }
        }

        if (!user) return res.status(400).json({ message: "Invalid ID/Email or Password." });

        if (!isStaff && !user.isApproved) return res.status(403).json({ message: "Your account is under verification by HOD. Please wait." });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid ID/Email or Password." });

        let rolesArray = [actualRole]; 
        if (user.additionalRoles && Array.isArray(user.additionalRoles)) rolesArray = [...new Set([...rolesArray, ...user.additionalRoles])]; 

        const jwtSecret = process.env.JWT_SECRET;
        const token = jwt.sign({ id: user._id, role: actualRole, roles: rolesArray, additionalRoles: user.additionalRoles || [] }, jwtSecret, { expiresIn: '1d' });

        res.status(200).json({ 
            message: "Login successful!", token, 
            user: { _id: user._id, name: user.name, email: user.email, userId: isStaff ? user.empId : user.regNo, empId: isStaff ? user.empId : null, role: actualRole, roles: rolesArray, additionalRoles: user.additionalRoles || [], department: isStaff ? user.department : user.branch, semester: isStaff ? null : user.semester }
        });
    } catch (error) { res.status(500).json({ message: "Server error", error: error.message }); }
});

// -----------------------------------------------------------------------------
// 4. GET CURRENT USER PROFILE
// -----------------------------------------------------------------------------
router.get('/me', verifyToken, async (req, res) => {
    try {
        const UserModel = getUserModel(req.user.role); 
        const user = await UserModel.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: "User not found." });
        res.status(200).json(user);
    } catch (error) { res.status(500).json({ message: "Error fetching profile", error: error.message }); }
});

// -----------------------------------------------------------------------------
// 5. UPDATE PROFILE DETAILS
// -----------------------------------------------------------------------------
router.put('/update-profile', verifyToken, uploadProfile.single('profilePhoto'), async (req, res) => {
    try {
        const { name, mobile, qualification, email, empId, joiningDate } = req.body;
        const UserModel = getUserModel(req.user.role); 
        const user = await UserModel.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User account not found." });

        if (name) user.name = name;
        if (mobile !== undefined) user.mobile = mobile;
        if (qualification !== undefined) user.qualification = qualification;
        if (email) user.email = email;
        if (empId) user.empId = empId;
        if (joiningDate) user.joiningDate = joiningDate;
        
        if (req.file) {
            // Delete old photo from Cloudinary if exists
            if (user.profilePhoto && user.profilePhoto.includes('cloudinary.com')) {
                try {
                    const urlParts = user.profilePhoto.split('/');
                    const publicId = urlParts.slice(-1)[0].split('.')[0];
                    await cloudinary.uploader.destroy(`gec_sheohar/profiles/${publicId}`);
                } catch (e) { console.log("Could not delete old photo"); }
            }
            
            const photoUrl = req.file.path; // Cloudinary URL
            user.profilePhoto = photoUrl; 
            if (user.profilePicUrl !== undefined) user.profilePicUrl = photoUrl; 
        }
        await user.save();
        const updatedUser = user.toObject(); delete updatedUser.password;
        res.status(200).json({ message: "Profile updated successfully", user: updatedUser });
    } catch (error) { res.status(500).json({ message: "Error updating profile", error: error.message }); }
});

// -----------------------------------------------------------------------------
// 6. UPLOAD PROFILE PHOTO API
// -----------------------------------------------------------------------------
router.post('/upload-photo', verifyToken, uploadProfile.single('profilePic'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No image file provided." });
        const UserModel = getUserModel(req.user.role); 
        const user = await UserModel.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found." });

        const photoUrl = req.file.path; // Cloudinary URL
        const oldPic = user.profilePhoto || user.profilePicUrl;
        
        // Delete old photo from Cloudinary if exists
        if (oldPic && oldPic.includes('cloudinary.com')) {
            try {
                const urlParts = oldPic.split('/');
                const publicId = urlParts.slice(-1)[0].split('.')[0];
                await cloudinary.uploader.destroy(`gec_sheohar/profiles/${publicId}`);
            } catch (e) { console.log("Could not delete old photo"); }
        }

        user.profilePhoto = photoUrl;
        if (user.profilePicUrl !== undefined) user.profilePicUrl = photoUrl; 
        await user.save();
        res.status(200).json({ message: "Profile photo updated!", profilePicUrl: photoUrl });
    } catch (error) { res.status(500).json({ message: "Error uploading photo", error: error.message }); }
});

// -----------------------------------------------------------------------------
// 7. DELETE PROFILE PHOTO API
// -----------------------------------------------------------------------------
router.delete('/delete-photo', verifyToken, async (req, res) => {
    try {
        const UserModel = getUserModel(req.user.role); 
        const user = await UserModel.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found." });
        
        const photoPath = user.profilePhoto || user.profilePicUrl;
        if (photoPath && photoPath.includes('cloudinary.com')) {
            try {
                const urlParts = photoPath.split('/');
                const publicId = urlParts.slice(-1)[0].split('.')[0];
                await cloudinary.uploader.destroy(`gec_sheohar/profiles/${publicId}`);
            } catch (e) { console.log("Could not delete photo"); }
            
            user.profilePhoto = ""; 
            if (user.profilePicUrl !== undefined) user.profilePicUrl = "";
            await user.save();
        }
        res.status(200).json({ message: "Profile photo removed successfully!" });
    } catch (error) { res.status(500).json({ message: "Error deleting photo", error: error.message }); }
});

// -----------------------------------------------------------------------------
// 8. CHANGE PASSWORD
// -----------------------------------------------------------------------------
router.put('/change-password', verifyToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const UserModel = getUserModel(req.user.role); 
        const user = await UserModel.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User account not found." });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Incorrect current password." });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();
        res.status(200).json({ message: "Password updated successfully!" });
    } catch (error) { res.status(500).json({ message: "Error updating password", error: error.message }); }
});

module.exports = router;
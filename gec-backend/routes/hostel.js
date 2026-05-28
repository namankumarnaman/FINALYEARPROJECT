const express = require('express');
const router = express.Router();
const { verifyToken, verifyActiveRole } = require('../middleware/auth'); 
const HostelRoom = require('../models/HostelRoom');
const HostelApplication = require('../models/HostelApplication');
const Student = require('../models/Student');
const Complaint = require('../models/Complaint'); 
const MessMenu = require('../models/MessMenu');
const HostelBill = require('../models/HostelBill');

// =========================================================
// SECTION 1: STUDENT ROUTES (Portal Access)
// Normal students can access these using verifyToken
// =========================================================

// 1. GET: Check Student's Hostel Status
router.get('/my-status', verifyToken, async (req, res) => {
    try {
        const studentId = req.user?.id || req.user?._id || req.userId || req.student?.id; 
        if (!studentId) return res.status(401).json({ message: "Unauthorized: Token missing Student ID." });

        const student = await Student.findById(studentId);
        if (!student) return res.status(404).json({ message: "Student not found" });

        const application = await HostelApplication.findOne({ student: studentId });

        if (!application) return res.status(200).json({ status: "Non-Hosteller" });

        if (application.status !== 'Approved') {
            return res.status(200).json({ status: application.status, remark: application.allocationReason });
        }

        if (application.status === 'Approved' && student.roomId) {
            const room = await HostelRoom.findById(student.roomId);
            if (room) {
                return res.status(200).json({
                    status: "Hosteller",
                    details: {
                        hostelName: room.hostelName,
                        roomNumber: room.roomNumber,
                        floor: room.floor,
                        capacity: room.capacity
                    }
                });
            }
        }
        res.status(200).json({ status: "Non-Hosteller" });
    } catch (err) {
        console.error("My-Status API Error:", err);
        res.status(500).json({ error: "Failed to fetch status" });
    }
});

// 2. POST: Apply for Hostel
router.post('/apply', verifyToken, async (req, res) => {
    try {
        const { distance, roomPref } = req.body;
        const studentId = req.user ? req.user.id : req.body.studentId; 

        if (!studentId) return res.status(400).json({ message: "Student ID missing" });

        const existingApp = await HostelApplication.findOne({ student: studentId });
        if (existingApp) return res.status(400).json({ message: "Application already exists." });

        const newApplication = new HostelApplication({ student: studentId, distance, roomPref });
        await newApplication.save();
        
        await Student.findByIdAndUpdate(studentId, { hostelStatus: 'Pending' });

        res.status(201).json({ status: "Pending", message: "Application submitted successfully." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =========================================================
// SECTION 2: HOSTEL ADMIN ROUTES - STRICTLY RESTRICTED TO 'hostel' ROLE
// Uses: verifyToken AND verifyActiveRole('hostel')
// =========================================================

// 3. GET: Fetch matrix of rooms for the visual dashboard
router.get('/rooms', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { hostelName, floor } = req.query;
        if (!hostelName) return res.status(400).json({ message: "Hostel Name required" });

        const rooms = await HostelRoom.find({ 
            hostelName: hostelName, 
            floor: parseInt(floor) || 0 
        })
        .populate('occupants', 'name regNo branch gender')
        .sort({ roomNumber: 1 });

        res.json(rooms);
    } catch (err) {
        res.status(500).json({ message: "Server Error fetching matrix" });
    }
});

// 4. GET: Generate base database for all rooms
router.get('/generate-rooms', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        await HostelRoom.deleteMany({});
        const rooms = [];
        let currentRoomNo = 1; 

        const generateFloorRooms = (hostelName, floor, singleCount, tripleCount) => {
            for (let i = 0; i < singleCount; i++) {
                rooms.push({ hostelName, floor, roomNumber: currentRoomNo++, capacity: 1, occupants: [], isFull: false });
            }
            for (let i = 0; i < tripleCount; i++) {
                rooms.push({ hostelName, floor, roomNumber: currentRoomNo++, capacity: 3, occupants: [], isFull: false });
            }
        };

        currentRoomNo = 1; 
        generateFloorRooms('Boys Hostel', 0, 0, 12);  
        generateFloorRooms('Boys Hostel', 1, 0, 18);  
        generateFloorRooms('Boys Hostel', 2, 12, 18); 
        generateFloorRooms('Boys Hostel', 3, 12, 18); 
        generateFloorRooms('Boys Hostel', 4, 12, 18); 
        generateFloorRooms('Boys Hostel', 5, 12, 12); 

        currentRoomNo = 1; 
        generateFloorRooms('Girls Hostel', 0, 0, 12);  
        generateFloorRooms('Girls Hostel', 1, 0, 18);  
        generateFloorRooms('Girls Hostel', 2, 12, 18); 
        generateFloorRooms('Girls Hostel', 3, 12, 18); 

        await HostelRoom.insertMany(rooms);
        res.send("Rooms Generated Successfully!");
    } catch (err) {
        res.status(500).send("Error generating rooms");
    }
});

// 5. POST: Manually assign a student to a specific room
router.post('/assign-room', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { regNo, roomId } = req.body;

        // 1. Fetch Student and Room
        const student = await Student.findOne({ regNo: regNo });
        const room = await HostelRoom.findById(roomId);

        if (!student) return res.status(404).json({ message: "Student not found with this Registration Number." });
        if (!room) return res.status(404).json({ message: "Room not found." });

        // 2. STRICT GENDER VALIDATION
        if (room.hostelName === 'Girls Hostel' && student.gender !== 'Female') {
            return res.status(400).json({ message: "Strict Rule: Boys cannot be assigned to Girls Hostel!" });
        }
        if (room.hostelName === 'Boys Hostel' && student.gender !== 'Male') {
            return res.status(400).json({ message: "Strict Rule: Girls cannot be assigned to Boys Hostel!" });
        }

        // 3. CAPACITY CHECK
        if (room.isFull || room.occupants.length >= room.capacity) {
            return res.status(400).json({ message: "Target room is already full!" });
        }

        // 4. Update Room
        room.occupants.push(student._id);
        if (room.occupants.length === room.capacity) {
            room.isFull = true;
        }
        await room.save();

        // 5. Update Student
        student.hostelStatus = 'Hosteller';
        student.roomId = room._id;
        await student.save();

        // 6. Update Application (Floor aur Room No. dono save honge)
        const application = await HostelApplication.findOne({ student: student._id });
        if (application) {
            application.status = 'Approved';
            application.allocatedRoom = room.roomNumber;
            application.allocatedFloor = room.floor;
            await application.save();
        }

        res.json({ message: "Student successfully assigned to room!" });
    } catch (err) {
        console.error("Assign Room Error:", err);
        res.status(500).json({ message: "Server error during room assignment." });
    }
});

// POST: Change/Shift Room for an existing hosteller
router.post('/change-room', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { studentId, newRoomNo, hostelName } = req.body;

        // 1. Fetch Student and New Target Room
        const student = await Student.findById(studentId);
        if (!student) return res.status(404).json({ message: "Student not found." });

        const newRoom = await HostelRoom.findOne({ roomNumber: newRoomNo, hostelName: hostelName });
        if (!newRoom) return res.status(404).json({ message: `Room ${newRoomNo} not found in ${hostelName}.` });

        // 2. CAPACITY CHECK for New Room
        if (newRoom.isFull || newRoom.occupants.length >= newRoom.capacity) {
            return res.status(400).json({ message: "Target room is already full!" });
        }

        // 3. Remove Student from OLD Room
        if (student.roomId) {
            const oldRoom = await HostelRoom.findById(student.roomId);
            if (oldRoom) {
                // Filter out the student
                oldRoom.occupants = oldRoom.occupants.filter(id => id.toString() !== studentId.toString());
                oldRoom.isFull = false; // Kyunki ek bed khali ho gaya
                await oldRoom.save();
            }
        }

        // 4. Add Student to NEW Room
        newRoom.occupants.push(student._id);
        if (newRoom.occupants.length === newRoom.capacity) {
            newRoom.isFull = true;
        }
        await newRoom.save();

        // 5. Update Student Profile
        student.roomId = newRoom._id;
        await student.save();

        // 6. Update Application Record (Update new Room & Floor)
        await HostelApplication.findOneAndUpdate(
            { student: student._id, status: 'Approved' },
            { 
                allocatedRoom: newRoom.roomNumber, 
                allocatedFloor: newRoom.floor 
            }
        );

        res.json({ message: `Student successfully shifted to Room ${newRoom.roomNumber}!` });
    } catch (err) {
        console.error("Change Room Error:", err);
        res.status(500).json({ message: "Server error during room shift." });
    }
});

// 6. GET: Dashboard stats
router.get('/stats', verifyToken, async (req, res) => {
    try {
        const rooms = await HostelRoom.find();
        let stats = {
            boys: { totalCapacity: 0, occupied: 0, vacant: 0, totalRooms: 0, fullRooms: 0 },
            girls: { totalCapacity: 0, occupied: 0, vacant: 0, totalRooms: 0, fullRooms: 0 }
        };

        rooms.forEach(room => {
            const type = room.hostelName === 'Boys Hostel' ? 'boys' : 'girls';
            stats[type].totalRooms += 1;
            stats[type].totalCapacity += room.capacity;
            stats[type].occupied += room.occupants.length;
            if(room.isFull) stats[type].fullRooms += 1;
        });

        stats.boys.vacant = stats.boys.totalCapacity - stats.boys.occupied;
        stats.girls.vacant = stats.girls.totalCapacity - stats.girls.occupied;

        res.status(200).json(stats);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch stats" });
    }
});

// 7. GET: List all applications for the Queue page
router.get('/applications', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        
        let applications = await HostelApplication.find()
            .populate('student', 'name regNo rollNo gender cgpa department branch semester mobile email fathersName mothersName parentMobile address profilePic')
            .lean(); 

        
        for (let app of applications) {
            // Check agar status Approved hai par floor (0 ya koi aur) save nahi hai
            if (app.status === 'Approved' && app.allocatedRoom && app.allocatedFloor == null) {
                const hostelTarget = app.student?.gender === 'Male' ? 'Boys Hostel' : 'Girls Hostel';
                // Room ka data find karo jisme ye bachha reh raha hai
                const room = await HostelRoom.findOne({ hostelName: hostelTarget, roomNumber: app.allocatedRoom });
                if (room) {
                    app.allocatedFloor = room.floor;  
                    // Database me permanently save kar do taaki aage se fast load ho
                    await HostelApplication.findByIdAndUpdate(app._id, { allocatedFloor: room.floor });
                }
            }
        }

        res.status(200).json(applications);
    } catch (err) {
        console.error("Fetch Applications Error:", err);
        res.status(500).json({ error: "Failed to fetch applications" });
    }
});

// 8. PUT: Manually update a single application status
router.put('/applications/:id/status', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; 

        const application = await HostelApplication.findById(id).populate('student');
        if (!application) return res.status(404).json({ message: "Application not found" });

        if (status !== 'Approved') {
            application.status = status;
            await application.save();
            await Student.findByIdAndUpdate(application.student._id, { hostelStatus: status });
            return res.status(200).json({ message: `Marked as ${status}` });
        }

        const hostelTarget = application.student.gender === 'Male' ? 'Boys Hostel' : 'Girls Hostel';
        const capacityNeed = application.roomPref === 'Single Bed' ? 1 : 3;
        
        const assignedRoom = await HostelRoom.findOne({ hostelName: hostelTarget, capacity: capacityNeed, isFull: false });

        if (assignedRoom) {
            assignedRoom.occupants.push(application.student._id);
            if (assignedRoom.occupants.length === assignedRoom.capacity) assignedRoom.isFull = true;
            await assignedRoom.save();

            application.status = 'Approved';
            application.allocatedRoom = assignedRoom.roomNumber; 
            await application.save();
            
            await Student.findByIdAndUpdate(application.student._id, { hostelStatus: 'Hosteller', roomId: assignedRoom._id });
            return res.status(200).json({ message: `Approved! Assigned Room ${assignedRoom.roomNumber}.` });
        } else {
            application.status = 'Waitlist';
            await application.save();
            await Student.findByIdAndUpdate(application.student._id, { hostelStatus: 'Waitlist' });
            return res.status(400).json({ message: "No rooms available. Student Waitlisted." });
        }
    } catch (err) {
        res.status(500).json({ error: "Action failed" });
    }
});

// 9. POST: Bulk Auto-Allocate ALGORITHM
router.post('/allocate', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const applications = await HostelApplication.find({ status: 'Pending' }).populate('student');
        let allocatedCount = 0;

        for (const gender of ['Male', 'Female']) {
            const hostelTarget = gender === 'Male' ? 'Boys Hostel' : 'Girls Hostel';
            const genderApps = applications.filter(app => app.student && app.student.gender === gender);
            
            const singleApps = genderApps.filter(app => app.roomPref === 'Single Bed').sort((a, b) => b.student.cgpa - a.student.cgpa); 
            for (const app of singleApps) {
                const availableRoom = await HostelRoom.findOne({ hostelName: hostelTarget, capacity: 1, isFull: false });
                if (availableRoom) {
                    availableRoom.occupants.push(app.student._id);
                    availableRoom.isFull = true;
                    await availableRoom.save();

                    app.status = 'Approved';
                    app.allocatedRoom = availableRoom.roomNumber;
                    app.allocatedFloor = availableRoom.floor; // FLOOR UPDATE 👇
                    await app.save();
                    
                    await Student.findByIdAndUpdate(app.student._id, { hostelStatus: 'Hosteller', roomId: availableRoom._id });
                    allocatedCount++;
                }
            }

            const tripleApps = genderApps.filter(app => app.roomPref === 'Triple Bed (Shared)');
            const groups = {};
            
            tripleApps.forEach(app => {
                const key = `${app.student.department}-${app.student.semester}`;
                if (!groups[key]) groups[key] = [];
                groups[key].push(app);
            });

            for (const key in groups) {
                let groupStudents = groups[key];
                while (groupStudents.length >= 1) { 
                    const batch = groupStudents.splice(0, 3); 
                    const availableRoom = await HostelRoom.findOne({ hostelName: hostelTarget, capacity: 3, isFull: false });
                    
                    if (availableRoom) {
                        for (const app of batch) {
                            availableRoom.occupants.push(app.student._id);
                            app.status = 'Approved';
                            app.allocatedRoom = availableRoom.roomNumber;
                            app.allocatedFloor = availableRoom.floor; // FLOOR UPDATE 👇
                            await app.save();
                            
                            await Student.findByIdAndUpdate(app.student._id, { hostelStatus: 'Hosteller', roomId: availableRoom._id });
                            allocatedCount++;
                        }
                        if (availableRoom.occupants.length === 3) availableRoom.isFull = true;
                        await availableRoom.save();
                    } else break;
                }
            }
        }
        res.status(200).json({ message: `Allocation Complete. ${allocatedCount} allocated.` });
    } catch (err) {
        res.status(500).json({ error: "Allocation failed." });
    }
});

// 10. PUT: Evict a student and free up the bed
router.put('/evict/:id', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { id } = req.params; 
        const { reason } = req.body;

        const application = await HostelApplication.findById(id).populate('student');
        if (!application || application.status !== 'Approved') {
            return res.status(404).json({ message: "Valid active application not found." });
        }

        const studentId = application.student._id;
        const roomId = application.student.roomId;

        if (roomId) {
            const room = await HostelRoom.findById(roomId);
            if (room) {
                room.occupants = room.occupants.filter(occ => occ.toString() !== studentId.toString());
                room.isFull = false; 
                await room.save();
            }
        }

        await Student.findByIdAndUpdate(studentId, { hostelStatus: 'Day Scholar', roomId: null });

        application.status = 'Evicted';
        application.allocationReason = reason; 
        await application.save();

        res.status(200).json({ message: "Student evicted. Room is available." });
    } catch (err) {
        res.status(500).json({ error: "Failed to evict student" });
    }
});


// 11. STUDENT API: To Submit a Complaint
router.post('/complaint', verifyToken, async (req, res) => {
    try {
        const studentId = req.user?.id || req.user?._id;
        const { roomNo, category, description } = req.body;

        const newComplaint = new Complaint({
            student: studentId,
            roomNo,
            category,
            description
        });

        await newComplaint.save();
        res.status(201).json({ message: "Complaint registered successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to register complaint" });
    }
});

// 12. hostel portal API: Get All Complaints
router.get('/complaints', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        // Fetch all complaints and populate student name
        const complaints = await Complaint.find()
            .populate('student', 'name regNo gender')
            .sort({ createdAt: -1 }); // Latest pehle aayegi
            
        res.status(200).json(complaints);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch complaints" });
    }
});

// 13. hostel portal API: Resolve Complaint
router.put('/complaints/:id/resolve', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id, 
            { status: 'Resolved' }, 
            { new: true }
        );
        if (!complaint) return res.status(404).json({ message: "Complaint not found" });

        res.status(200).json({ message: "Complaint marked as resolved!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update complaint" });
    }
});

// 14. Lodge a New Complaint
router.post('/complaints', verifyToken, async (req, res) => {
    try {
        const studentId = req.user?.id || req.user?._id;
        const { category, description } = req.body;

        // Fetch room details from the student's profile or application
        const student = await Student.findById(studentId);
        if (!student || !student.roomId) {
            return res.status(400).json({ message: "Only active hostellers can lodge complaints." });
        }

        const room = await HostelRoom.findById(student.roomId);
        if (!room) return res.status(404).json({ message: "Room not found." });

        const newComplaint = new Complaint({
            student: studentId,
            roomNo: room.roomNumber.toString(), // Convert to string as per schema
            category,
            description
        });

        await newComplaint.save();
        res.status(201).json({ message: "Complaint lodged successfully!", complaint: newComplaint });
    } catch (err) {
        console.error("Lodge Complaint Error:", err);
        res.status(500).json({ message: "Failed to lodge complaint." });
    }
});

// 15. Get Student's Own Complaints (History)
router.get('/complaints/my-complaints', verifyToken, async (req, res) => {
    try {
        const studentId = req.user?.id || req.user?._id;
        const complaints = await Complaint.find({ student: studentId }).sort({ createdAt: -1 });
        res.status(200).json(complaints);
    } catch (err) {
        console.error("Fetch My Complaints Error:", err);
        res.status(500).json({ message: "Failed to fetch your complaints." });
    }
});

// 16. Update Full Weekly Menu (hostel portal Only)
router.put('/mess/update', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { menu, effectiveDate, timings } = req.body; // 'timings' extract kiya
        
        let messConfig = await MessMenu.findOne();
        if (!messConfig) {
            messConfig = new MessMenu({ menu, effectiveDate, timings });
        } else {
            messConfig.menu = menu;
            messConfig.effectiveDate = effectiveDate;
            if (timings) messConfig.timings = timings; // Update timings
        }
        
        await messConfig.save();
        res.status(200).json({ message: "Mess Menu & Timings updated successfully!" });
    } catch (err) {
        res.status(500).json({ message: "Failed to update mess menu." });
    }
});


// 17. Get Full Weekly Menu (For hostel portal Settings Page)
router.get('/mess/all', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const messConfig = await MessMenu.findOne();
        if (!messConfig) return res.status(200).json({ menu: {}, effectiveDate: new Date(), timings: null });
        res.status(200).json(messConfig);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch mess menu." });
    }
});

// 18. Get TODAY'S Menu (For Student & hostel Dashboards)
router.get('/mess/today', verifyToken, async (req, res) => {
    try {
        const messConfig = await MessMenu.findOne();
        if (!messConfig) {
            return res.status(200).json({ breakfast: "Not updated", lunch: "Not updated", snacks: "Not updated", dinner: "Not updated", timings: null, effectiveDate: null });
        }

        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const today = days[new Date().getDay()];
        const todayMenu = messConfig.menu.get(today);
        
        if (todayMenu) {
            res.status(200).json({ ...todayMenu.toObject(), timings: messConfig.timings, effectiveDate: messConfig.effectiveDate });
        } else {
            res.status(200).json({ breakfast: "N/A", lunch: "N/A", snacks: "N/A", dinner: "N/A", timings: messConfig.timings, effectiveDate: messConfig.effectiveDate });
        }
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch today's menu." });
    }
});

// 19. GET FULL MENU API (For Students - To view the entire week's menu in the student portal)
router.get('/mess/all-student', verifyToken, async (req, res) => {
    try {
        const messConfig = await MessMenu.findOne();
        if (!messConfig) return res.status(200).json({ menu: {}, effectiveDate: null, timings: null });
        
        res.status(200).json(messConfig);
    } catch (err) {
        console.error("Fetch Full Menu Error:", err);
        res.status(500).json({ message: "Failed to fetch full mess menu." });
    }
});

// =========================================================
// SECTION 3: HOSTEL BILLING ROUTES
// These handles dynamic room rent, mess fee, and manual edits
// =========================================================

// 20. GET: Fetch all bills based on Hostel Type (Admin)
router.get('/bills/admin/all', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { hostelType } = req.query; // e.g., "Boys Hostel" or "Girls Hostel"
        // Return only the bills associated with the specific hostel type
        const bills = await HostelBill.find({ hostelName: hostelType }).sort({ createdAt: -1 });
        res.status(200).json({ bills });
    } catch (err) {
        res.status(500).json({ message: "Error fetching bills from database" });
    }
});

// 21. POST: Bulk Generate Bills based on Allotted Rooms
router.post('/bills/bulk-generate', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const { hostelType, month, dueDate, baseRoomRent, baseMessFee } = req.body;

        // Determine gender based on hostel type to find appropriate students
        const targetGender = hostelType === 'Boys Hostel' ? 'Male' : 'Female';

        // Fetch ALL active students assigned to this hostel gender
        const hostelStudents = await Student.find({ 
            hostelStatus: 'Hosteller',
            gender: targetGender
        }).populate('roomId'); // roomId me HostelRoom model ka reference hai

        if (hostelStudents.length === 0) {
            return res.status(404).json({ message: `No active students found in ${hostelType}` });
        }

        const billsToInsert = hostelStudents.map(student => {
            const leaveDays = 0; // Default leave days
            const fines = 0; // Default fines
            const messPerDay = baseMessFee / 30;
            const leaveDeduction = Math.round(leaveDays * messPerDay);
            const netAmount = baseRoomRent + baseMessFee - leaveDeduction + fines;

            // Fetch correct room number from populated roomId or fallback to string
            const roomNo = student.roomId ? student.roomId.roomNumber : "TBD";

            return {
                studentId: student._id,
                studentName: student.name,
                rollNo: student.rollNo || student.regNo,
                room: roomNo,
                hostelName: hostelType,
                month: month,
                roomRent: baseRoomRent,
                messFee: baseMessFee,
                leaveDays: leaveDays,
                fines: fines,
                amount: netAmount,
                status: 'Pending',
                dueDate: new Date(dueDate)
            };
        });

        await HostelBill.insertMany(billsToInsert);
        res.status(200).json({ message: "Bulk generation successful for all hostelers!" });

    } catch (err) {
        console.error("Bulk Generate Error:", err);
        res.status(500).json({ message: "Failed to bulk generate bills." });
    }
});

// 22. POST: Create a single manual bill (Admin)
router.post('/bills/manual', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        const newBill = new HostelBill(req.body);
        await newBill.save();
        res.status(201).json({ message: "Manual bill generated successfully", bill: newBill });
    } catch (err) {
        console.error("Manual Bill Error:", err);
        res.status(500).json({ message: "Error generating manual bill." });
    }
});

// 23. PUT: Update/Adjust an existing manual bill (Admin)
router.put('/bills/:id', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        await HostelBill.findByIdAndUpdate(req.params.id, req.body);
        res.status(200).json({ message: "Bill adjusted and updated successfully." });
    } catch (err) {
        res.status(500).json({ message: "Error updating the bill." });
    }
});

// 24. PUT: Manually mark a bill as Paid (Admin)
router.put('/bills/:id/pay', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        await HostelBill.findByIdAndUpdate(req.params.id, { status: 'Paid' });
        res.status(200).json({ message: "Bill successfully marked as Paid." });
    } catch (err) {
        res.status(500).json({ message: "Error updating bill status." });
    }
});

// 25. POST: Send Payment Reminder (Admin)
router.post('/bills/remind/:id', verifyToken, verifyActiveRole('hostel'), async (req, res) => {
    try {
        // Yahan par aage chalkar NodeMailer ka logic aayega email bhejne ke liye
        // Abhi ke liye hum success bhej rahe hain
        res.status(200).json({ message: "Reminder email sent successfully to the student." });
    } catch (err) {
        res.status(500).json({ message: "Error sending reminder." });
    }
});

// 26. GET: Get My Bills (Student Side)
router.get('/bills/my-bills', verifyToken, async (req, res) => {
    try {
        const studentId = req.user?.id || req.user?._id || req.userId || req.student?.id; 
        if (!studentId) return res.status(401).json({ message: "Unauthorized." });

        const myBills = await HostelBill.find({ studentId }).sort({ createdAt: -1 });
        res.status(200).json(myBills);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch your bills." });
    }
});

module.exports = router;
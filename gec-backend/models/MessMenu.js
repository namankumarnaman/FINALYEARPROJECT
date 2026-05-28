const mongoose = require('mongoose');

const messMenuSchema = new mongoose.Schema({
    effectiveDate: { 
        type: Date, 
        default: Date.now 
    },
    // Naya Timings Object
    timings: {
        breakfast: { type: String, default: "08:30 AM - 10:00 AM" },
        lunch: { type: String, default: "01:00 PM - 02:00 PM" },
        snacks: { type: String, default: "05:00 PM - 06:00 PM" },
        dinner: { type: String, default: "08:00 PM - 10:00 PM" }
    },
    menu: {
        type: Map,
        of: {
            breakfast: { type: String, default: "" },
            lunch: { type: String, default: "" },
            snacks: { type: String, default: "" },
            dinner: { type: String, default: "" }
        }
    }
});

module.exports = mongoose.model('MessMenu', messMenuSchema);
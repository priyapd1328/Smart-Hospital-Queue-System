const db = require('../config/db');

// Link a User ID to a Doctor Profile
exports.createDoctorProfile = async (req, res) => {
    // Destructure values from the request body
    const { user_id, department, specialization, avg_consult_time } = req.body;

    try {
        await db.execute(
            'INSERT INTO doctors (user_id, department, specialization, avg_consult_time) VALUES (?, ?, ?, ?)',
            [
                user_id || null,           // If missing, send null instead of undefined
                department || null, 
                specialization || null, 
                avg_consult_time || 15     // Default to 15 mins if not provided
            ]
        );
        res.status(201).json({ message: "Doctor profile linked successfully!" });
    } catch (error) {
        // If user_id 2 doesn't exist in the users table, this will catch the foreign key error
        res.status(500).json({ error: error.message });
    }
};

// Get all doctors with their names from the users table
exports.getAllDoctors = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT d.id, u.name, d.department, d.specialization 
            FROM doctors d
            JOIN users u ON d.user_id = u.id
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
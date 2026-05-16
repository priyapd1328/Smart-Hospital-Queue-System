const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST: Register a new patient (Remote Check-in)
router.post('/register', async (req, res) => {
    const { patient_name, phone_number, visit_reason, doctor_id, is_emergency } = req.body; 
    
    try {
        // --- 1. Step: Save or Update Patient Info ---
        const patientUpsertQuery = `
            INSERT INTO patients (phone_number, full_name) 
            VALUES (?, ?) 
            ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)
        `;
        await db.query(patientUpsertQuery, [phone_number, patient_name]);

        // --- 2. Step: Generate Token Number ---
        const [tokenResults] = await db.query(`
            SELECT COUNT(*) + 1 AS nextToken FROM appointments 
            WHERE doctor_id = ? AND DATE(created_at) = CURDATE()
        `, [doctor_id]);
        const token_number = tokenResults[0].nextToken || 1;

        // --- 3. Step: Insert Appointment with Emergency Flag ---
        const insertQuery = `
            INSERT INTO appointments (patient_name, phone_number, visit_reason, doctor_id, token_number, status, is_emergency) 
            VALUES (?, ?, ?, ?, ?, 'pending', ?)
        `;

        await db.query(insertQuery, [
            patient_name, 
            phone_number, 
            visit_reason || (is_emergency ? 'Emergency' : 'General Consultation'), 
            doctor_id, 
            token_number, 
            is_emergency ? 1 : 0 
        ]);

        return res.status(200).json({ message: "Registered successfully", token_number: token_number });
    } catch (err) {
        console.error("Registration Error:", err);
        return res.status(500).json({ message: "Failed to register patient", error: err.message });
    }
});

// GET: Doctor's specific queue
router.get('/doctor-queue/:id', async (req, res) => {
    const doctorId = req.params.id;
    try {
        const query = `
            SELECT * FROM appointments 
            WHERE doctor_id = ? AND status != 'completed'
            ORDER BY 
                is_emergency DESC, -- 🚨 Emergency patients (1) jump to the top
                token_number ASC    -- Then by token order
        `;
        const [results] = await db.query(query, [doctorId]);
        res.status(200).json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT: Update Status & Trigger Real-Time Notifications
router.put('/update-status', async (req, res) => {
    const { appointment_id, status } = req.body;
    const io = req.app.get('socketio'); 

    try {
        if (status === 'called') {
            const [appointment] = await db.query('SELECT doctor_id, token_number FROM appointments WHERE id = ?', [appointment_id]);
            const doctorId = appointment[0].doctor_id;
            const currentToken = appointment[0].token_number;

            // AUTO-COMPLETE RULE: Clear previous patient
            await db.query("UPDATE appointments SET status = 'completed' WHERE doctor_id = ? AND status = 'called'", [doctorId]);

            // FIND NEXT PATIENTS: Based on priority column
            const [nextPatients] = await db.query(`
                SELECT token_number FROM appointments 
                WHERE doctor_id = ? AND status = 'pending'
                ORDER BY 
                    is_emergency DESC, 
                    token_number ASC 
                LIMIT 2
            `, [doctorId]);

            // Notify next patients in line
            nextPatients.forEach((patient, index) => {
                const distance = index + 1;
                io.to(`token_${patient.token_number}`).emit('queue_update', {
                    message: `Token #${currentToken} is now in consultation. You are ${distance} person(s) away. Please be ready!`,
                    type: 'notification'
                });
            });
        }

        // Update the actual patient status
        await db.query('UPDATE appointments SET status = ? WHERE id = ?', [status, appointment_id]);

        res.status(200).json({ message: "Status updated and notifications sent" });
    } catch (err) {
        console.error("Status Update Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// PUT: Finalize Profile
router.put('/finalize-registration', async (req, res) => {
    const { phone_number, address, date_of_birth, gender } = req.body;
    try {
        const query = `UPDATE patients SET address = ?, date_of_birth = ?, gender = ? WHERE phone_number = ?`;
        const [result] = await db.query(query, [address, date_of_birth, gender, phone_number]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Patient not found" });
        res.status(200).json({ message: "Profile updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
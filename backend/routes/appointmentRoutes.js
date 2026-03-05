const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST: Register a new patient (Remote Check-in)
router.post('/register', async (req, res) => {
    const { patient_name, phone_number, visit_reason, doctor_id } = req.body;
    try {
        const patientUpsertQuery = `
            INSERT INTO patients (phone_number, full_name) 
            VALUES (?, ?) 
            ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)
        `;
        await db.query(patientUpsertQuery, [phone_number, patient_name]);

        const tokenQuery = `
            SELECT COUNT(*) + 1 AS nextToken 
            FROM appointments 
            WHERE doctor_id = ? AND DATE(created_at) = CURDATE()
        `;
        const [tokenResults] = await db.query(tokenQuery, [doctor_id]);
        const token_number = tokenResults[0].nextToken || 1;

        const insertQuery = `
            INSERT INTO appointments (patient_name, phone_number, visit_reason, doctor_id, token_number, status) 
            VALUES (?, ?, ?, ?, ?, 'pending')
        `;

        await db.query(insertQuery, [patient_name, phone_number, visit_reason || 'General Consultation', doctor_id, token_number]);

        return res.status(200).json({ message: "Registered successfully", token_number: token_number });
    } catch (err) {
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
                CASE WHEN visit_reason = 'Emergency / Acute Pain' THEN 1 ELSE 2 END, 
                token_number ASC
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
    const io = req.app.get('socketio'); // 1. Access the Socket.io instance

    try {
        if (status === 'called') {
            const [appointment] = await db.query('SELECT doctor_id, token_number FROM appointments WHERE id = ?', [appointment_id]);
            const doctorId = appointment[0].doctor_id;
            const currentToken = appointment[0].token_number;

            // AUTO-COMPLETE RULE: Clear previous patient
            await db.query("UPDATE appointments SET status = 'completed' WHERE doctor_id = ? AND status = 'called'", [doctorId]);

            // 2. LOGIC: Find the next 2 patients in the queue to notify them
            // We look for 'pending' patients for THIS doctor, following our priority rules
            const [nextPatients] = await db.query(`
                SELECT token_number FROM appointments 
                WHERE doctor_id = ? AND status = 'pending' AND token_number > ?
                ORDER BY 
                    CASE WHEN visit_reason = 'Emergency / Acute Pain' THEN 1 ELSE 2 END, 
                    token_number ASC 
                LIMIT 2
            `, [doctorId, currentToken]);

            // 3. EMIT: Send alerts to the next people if they exist
            nextPatients.forEach((patient, index) => {
                const distance = index + 1; // 1 person away or 2 people away
                io.to(`token_${patient.token_number}`).emit('queue_update', {
                    message: `Token #${currentToken} is now in consultation. You are ${distance} person(s) away. Please be ready!`,
                    type: 'notification'
                });
            });
        }

        // 4. Update the actual patient status
        await db.query('UPDATE appointments SET status = ? WHERE id = ?', [status, appointment_id]);

        res.status(200).json({ message: "Status updated and notifications sent to next patients" });
    } catch (err) {
        console.error(err);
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
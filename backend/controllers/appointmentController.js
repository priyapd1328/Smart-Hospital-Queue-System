const db = require('../config/db');

// 1. Get Doctor's specific Queue
exports.getDoctorQueue = async (req, res) => {
    const { doctorId } = req.params;
    try {
        const [rows] = await db.execute(`
            SELECT a.id, a.token_number, a.status, u.name as patient_name 
            FROM appointments a
            JOIN users u ON a.patient_id = u.id
            WHERE a.doctor_id = ? AND a.status != 'completed'
            ORDER BY a.token_number ASC
        `, [doctorId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. Update Status
exports.updateStatus = async (req, res) => {
    const { appointment_id, status } = req.body;
    try {
        await db.execute(
            'UPDATE appointments SET status = ? WHERE id = ?',
            [status, appointment_id]
        );
        res.json({ message: `Status updated to ${status}` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Get Live Queue
exports.getLiveQueue = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT a.token_number, u.name as patient_name, d.department 
            FROM appointments a
            JOIN users u ON a.patient_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.status = 'called'
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. Book Appointment
exports.bookAppointment = async (req, res) => {
    const { patient_id, doctor_id, date } = req.body;
    try {
        const [rows] = await db.execute(
            'SELECT MAX(token_number) as lastToken FROM appointments WHERE doctor_id = ? AND appointment_date = ?',
            [doctor_id, date]
        );
        const newToken = (rows[0].lastToken || 0) + 1;
        await db.execute(
            'INSERT INTO appointments (patient_id, doctor_id, appointment_date, token_number) VALUES (?, ?, ?, ?)',
            [patient_id, doctor_id, date, newToken]
        );
        res.status(201).json({ message: "Booked!", token: newToken });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
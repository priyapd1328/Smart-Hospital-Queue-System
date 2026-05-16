# Smart Hospital Queue Management System

A real-time patient triage and digital token platform designed to reduce hospital congestion and prioritize critical care through intelligent automation.

## 🚀 Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS / Custom Inline Styles, Lucide Icons
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Real-Time Layer:** Socket.io (WebSockets)
- **Voice Engine:** Web Speech API (SpeechSynthesis)

## 🚨 Core Features
1. **Smart Triage Algorithm:** Automatically moves emergency patients to the top of the queue based on data flags (`is_emergency`), bypassing routine sequences.
2. **Predictive Notifications:** Real-time distance updates ("You are 2 people away") pushed directly to patients using Socket rooms.
3. **Doctor Control Panel:** Single-click patient calling, automated voice announcements, and hospital-wide delay broadcast system.
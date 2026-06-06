# Implementation Plan - Office Video Meet (Zoom Clone)

## 🎯 Project Goals
Membangun aplikasi video conference internal kantor yang stabil untuk 10-100 user dengan desain premium dan modern.

## 🚀 Tech Stack
- **Framework:** Next.js (React)
- **Video Engine:** LiveKit (SFU Server)
- **Styling:** CSS Modern (Glassmorphism, Vibrant Colors, Dark Mode)
- **Components:** LiveKit React Components (Customized)
- **Icons:** Lucide React

## 💎 Features & UI/UX
1.  **Lobby Screen:** Preview kamera & mic sebelum masuk. Desain blur background yang elegan.
2.  **Meeting Room:**
    - **Smart Grid:** Otomatis menyesuaikan layout (2 user sampai 100 user).
    - **Active Speaker:** Highlight otomatis siapa yang lagi bicara.
    - **Control Bar:** Floating bar transparan dengan efek glassmorphism.
    - **Screen Sharing:** Satu klik buat presentasi.
    - **Chat Sidebar:** Real-time chat dengan desain minimalis.
3.  **Performance:**
    - **Selective Forwarding:** Server hanya kirim video yang sedang aktif dilihat (hemat bandwidth).
    - **Adaptive Bitrate:** Kualitas video menyesuaikan sinyal masing-masing user.

## 🛠️ Phases
- [x] Phase 1: Setup project & LiveKit Connection.
- [x] Phase 2: Building the Lobby & Media Preview.
- [x] Phase 3: Building the Main Meeting Room & Grid Layout.
- [x] Phase 4: Database Setup (Prisma + SQLite) & Auth (NextAuth) & Google Auth.
- [x] Phase 5: Admin & User Dashboard (Scheduling Management).
- [x] Phase 6: UI Polishing & Mobile Optimization.
- [x] Phase 7: Implement Recording feature can by admin only to active or not active.
- [x] Phase 8: Implement AI Features (Summarizer & Action Items) can by admin or user.
- [x] Phase 9: Attendance List & PDF Export (Track join/leave and export to PDF).
- [x] Phase 10: Fix All Mobile View Responsive on Meeting Room, Lobby, and Dashboard Admin

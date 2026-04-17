# 🎵 Project Rules: MelodyEng

## 1. Technical Stack
- **Frontend:** React.js (Vite), Tailwind CSS, Zustand (State Management).
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB (Mongoose).
- **Real-time:** Socket.io.
- **AI:** OpenAI API (GPT-4o / Whisper).

## 2. Coding Standards (Kiến trúc & Quy tắc Code)
- **Kiến trúc Backend:** Controller-Service-Route (Phân tách logic nghiệp vụ và logic API).
- **Kiến trúc Frontend:** Feature-based (Mỗi tính năng lớn nằm trong 1 folder riêng).
- **Naming Convention:** - Variables/Functions: `camelCase`.
    - Components: `PascalCase`.
    - Files: `kebab-case` (vd: `music-player.js`).
- **Git:** Sử dụng branch `main` cho bản chạy ổn định và `dev` cho phát triển.

## 3. Core Logic Rules
- **Lyrics Sync:** Luôn sử dụng định dạng JSON dựa trên file .LRC: `{ "time": 12.5, "text": "Hello from the other side" }`.
- **Gamification:**
    - Level 1: Điền từ (Ẩn 20% keywords).
    - Level 2: Sắp xếp câu/Dịch (Sử dụng Shuffle Algorithm).
    - Level 3: Phát âm (So sánh text người dùng đọc với text bài hát qua AI).
- **Security:** Mọi API cần bảo mật phải đi qua Middleware `verifyToken`.

## 4. AI Rules
- Không gọi trực tiếp API AI từ Frontend. Phải qua Backend để quản lý Quota và Bảo mật Key.
- Prompt cho AI phải rõ ràng, luôn yêu cầu trả về định dạng JSON để hệ thống dễ xử lý.
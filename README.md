# Giải Câu Đố (Nhom8_LTW) — Ứng dụng Web Trắc Nghiệm / Đố Vui

Ứng dụng web đố vui & quản lý câu hỏi theo chủ đề được xây dựng theo kiến trúc tách biệt **Client (Vite + React)**, **Server (Node.js + Express)** và **Database (MongoDB Atlas)**.

---

## 1. Kiến trúc & Thông tin triển khai

* **Client (Frontend):** Triển khai qua Vite (`client/`), kết nối tới backend qua biến môi trường `VITE_API_URL` (`https://nhom8-ltw-server.onrender.com`).
* **Server (Backend API):** Triển khai trên Render (`server/`), gắn router API dưới tiền tố `/api` (`server/routes/api.js`).
* **Database:** MongoDB Atlas (`Cluster0`), kết nối thông qua chuỗi `MONGODB_URI` (`mongodb+srv://...`)[cite: 6, 7].
* **Endpoint kiểm tra nhanh trạng thái hệ thống (GET):**
  `https://nhom8-ltw-server.onrender.com/api/bootstrap` *(trả về dữ liệu câu hỏi `qs`, lịch sử `h`, danh sách người chơi `u`, màu chủ đề `tp`, cài đặt `s`)*[cite: 4, 6].

---

## 2. Cấu trúc thư mục chính

```text
Nhom8_LTW/
├── client/                 # Mã nguồn giao diện (Vite)
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                 # Mã nguồn backend Express & Mongoose
│   ├── models/             # Question.js, History.js, AppState.js
│   ├── routes/
│   │   └── api.js          # Các route /api/bootstrap, /api/users/login, /api/questions, /api/history, /api/settings
│   ├── .env.example        # Mẫu biến môi trường cho server
│   ├── index.js            # Điểm khởi chạy server Express
│   ├── seedData.js         # Dữ liệu mẫu khởi tạo
│   └── package.json
└── README.md

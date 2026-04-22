# 🎓 FPT Greenwich Ceremony Registration System (Stitch)

> **"A Premium Graduation Experience, Orchestrated in Real-Time."**

Stitch là một giải pháp quản lý lễ tốt nghiệp toàn diện (SaaS-ready), được thiết kế để nâng tầm trải nghiệm của sinh viên và tối ưu hóa quy trình tổ chức của nhà trường. Hệ thống kết hợp sức mạnh của **Vue 3**, **NodeJS**, **PostgreSQL**, **Socket.io** và **Gemini AI** để tạo ra một hệ sinh thái đồng bộ từ lúc đăng ký đến khi cầm bằng trên sân khấu.

---

## 📑 Mục lục
- [🚀 Tình hình hiện tại](#-tình-hình-hiện-tại)
- [🏗️ Kiến trúc Hệ thống](#️-kiến-trúc-hệ-thống)
- [🛠️ Công nghệ Sử dụng (Tech Stack)](#️-công-nghệ-sử-dụng-tech-stack)
- [🧩 Các Module Chức năng](#-các-module-chức-năng)
- [🤖 Tích hợp AI (Gemini)](#-tích-hợp-ai-gemini)
- [🔐 Bảo mật & Hiệu năng](#-bảo-mật--hiệu-năng)
- [🤝 Liên hệ](#-liên-hệ)

---

## 🚀 Tình hình hiện tại

Tính đến tháng 4/2026, dự án đã đạt được các cột mốc quan trọng:
*   **Google OAuth 2.0 Integration**: Hoàn tất chuyển đổi sang hệ thống đăng nhập duy nhất qua Google Account theo whitelist của nhà trường.
*   **Excel Whitelist System**: Admin có thể import hàng ngàn sinh viên từ file Excel để cấp quyền truy cập tức thì.
*   **Cosmic Premium UI**: Giao diện được nâng cấp toàn diện với hiệu ứng Glassmorphism, Dark Mode và micro-animations mượt mà.
*   **AI Chatbot Ready**: Tích hợp trợ lý ảo Gemini giúp giải đáp thắc mắc và hướng dẫn sinh viên thực hiện quy trình đăng ký.
*   **Real-time Stage Control**: Hệ thống MC vận hành thực tế đã sẵn sàng để điều phối luồng sinh viên lên sân khấu theo thời gian thực.

---

## 🏗️ Kiến trúc Hệ thống

Hệ thống được thiết kế theo mô hình **Client-Server** với giao thức truyền tải đa dạng (REST API & WebSockets).

```mermaid
graph TB
    subgraph "Frontend Layer (Vue 3 Ecosystem)"
        UI[User Interface - Tailwind CSS]
        Pinia[Pinia - State Management]
        SocketClient[Socket.io Client]
        GeminiSDK[Gemini AI SDK]
    end

    subgraph "API & Logic Layer (Node.js/Express)"
        Router[Express Router]
        Auth[Google OAuth & JWT Guard]
        Logic[Business Controllers]
        SocketServer[Socket.io Server - Realtime]
        Prisma[Prisma ORM]
    end

    subgraph "Data & External Services"
        DB[(PostgreSQL Database)]
        Cloudinary((Cloudinary - Cloud Media))
        SMTP((SMTP - Gmail Service))
        GoogleAI((Google Gemini AI API))
    end

    %% Interactions
    UI <--> Pinia
    UI <--> SocketClient
    SocketClient <---- "WebSockets" ----> SocketServer
    UI -- "HTTPS Requests" --> Router
    Router --> Auth
    Auth --> Logic
    Logic --> SocketServer
    Logic --> Prisma
    Prisma <--> DB
    Logic --> Cloudinary
    Logic --> SMTP
    UI --> GeminiSDK
    GeminiSDK <--> GoogleAI
```

### Chi tiết luồng dữ liệu (Data Flow):
1.  **Authentication**: Người dùng đăng nhập qua Google -> Backend xác thực qua Google Auth Library -> Kiểm tra whitelist trong Postgres -> Trả về JWT.
2.  **Real-time Registration**: Khi sinh viên check-in tại cổng -> Staff quét QR -> Backend cập nhật DB -> Socket.io gửi tín hiệu đến MC Console và Admin Dashboard để cập nhật số liệu tức thì.
3.  **AI Assistance**: Sinh viên hỏi đáp qua Floating Chat -> Frontend gọi trực tiếp Gemini API với context của hệ thống để trả lời nhanh chóng.

---

## 🛠️ Công nghệ Sử dụng (Tech Stack)

### **Frontend (The Experience)**
- **Core:** Vue 3 (Composition API) + Vite (Build tool cực nhanh).
- **State:** Pinia - Quản lý trạng thái đồng bộ toàn ứng dụng.
- **Styling:** Tailwind CSS + Vanilla CSS Variables (Theme Cosmic Premium).
- **Animations:** Vue Transition + Canvas Confetti.
- **Utilities:** Axios (API), Vue-i18n (Đa ngôn ngữ), Chart.js (Thống kê).
- **Features:** `html5-qrcode` (Quét QR), `qr-code-styling` (Tạo vé).

### **Backend (The Brain)**
- **Runtime:** Node.js v18+ (ES Modules).
- **Framework:** Express.js - Linh hoạt và hiệu năng cao.
- **Database Layer:** Prisma ORM - Type-safe database client cho PostgreSQL.
- **Real-time:** Socket.io - Xử lý hàng nghìn kết nối đồng thời.
- **Security:** Helmet, CORS, Express-Rate-Limit, Bcrypt.

### **Services Layer (The Infrastructure)**
- **Database:** PostgreSQL (Hỗ trợ JSONB cho linh hoạt dữ liệu).
- **Media:** Cloudinary - Lưu trữ và tối ưu hóa ảnh chứng nhận/avatar.
- **Email:** Nodemailer + Gmail SMTP - Gửi vé và thông báo tự động.
- **GenAI:** Gemini 1.5 Flash - Trí tuệ nhân tạo thế hệ mới nhất.

---

## 🧩 Các Module Chức năng

### 🎓 1. Student Portal (Hành trình 5 bước)
1.  **Attendance**: Xác nhận tham dự & Thu thập thông tin cá nhân.
2.  **E-Ticket**: Tự thiết kế và tải về vé tốt nghiệp QR cá nhân hóa.
3.  **Seat Booking**: Chọn chỗ ngồi cho người thân (Sơ đồ ghế thông minh).
4.  **Gown Rental**: Đăng ký kích cỡ áo, đặt cọc và hẹn lịch nhận áo.
5.  **Payment**: Cổng thanh toán (QR/Chuyển khoản) và xác nhận hóa đơn.

### 🏢 2. Staff & Admin Portal (Vận hành)
*   **QR Scanner**: Công cụ quét chuyên dụng, xác thực vé sinh viên/khách mời.
*   **Logistics Management**: Quản lý xuất/nhập áo cử nhân, vòng tay, thiệp mời.
*   **Chat Hub**: Trung tâm phản hồi yêu cầu của sinh viên thời gian thực.
*   **Data Export**: Xuất báo cáo Excel, danh sách sinh viên theo nhiều tiêu chí.

### 🎤 3. MC Console (Stage Master)
*   **Live Stream Feed**: Danh sách sinh viên đã vào hội trường theo thứ tự.
*   **Queue Control**: Nhấn "Call to Stage" để hiển thị tên sinh viên lên màn hình lớn.
*   **Ceremony Sync**: Đồng bộ trạng thái nhận bằng của từng người.

---

## 🤖 Tích hợp AI (Gemini)

Hệ thống tích hợp **Stitch AI Assistant** sử dụng mô hình Gemini 1.5 Flash.
- **Hỗ trợ quy trình**: Giải đáp các thắc mắc về thời gian, địa điểm, quy định áo mũ và các bước đăng ký.
- **Personalized Context**: AI hiểu được trạng thái của sinh viên (như đã thanh toán chưa, đã nhận áo chưa) để đưa ra lời khuyên chính xác.
- **Cảm hứng**: Tạo những thông điệp chúc mừng tốt nghiệp đầy ý nghĩa dựa trên thông tin cá nhân sinh viên.

---

## 🔐 Bảo mật & Hiệu năng
*   **Role-based Access Control (RBAC)**: Phân quyền chặt chẽ giữa Student, Staff, MC và Admin.
*   **Rate Limiting**: Ngăn chặn Brute-force và Spam API.
*   **Optimized Queries**: Sử dụng Index trong PostgreSQL để đảm bảo tốc độ truy vấn hàng ngàn bản ghi dưới 100ms.
*   **Responsive Excellence**: Tối ưu hóa 100% cho thiết bị di động (Mobile-first design).

---

## 🤵 Tác giả
**Phan Công Duy Khương**
- 🎓 *Greenwich University Vietnam*
- 📧 Email: khuongpcdgcs230042@fpt.edu.vn
- 🎨 Role: Full-stack Architect & Lead Designer

---
*Dự án được phát triển với niềm đam mê dành cho Greenwich Graduation Ceremony 2026 🎓*

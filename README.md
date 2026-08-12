# 🎓 Greenwich Ceremony Registration System

> **"A Premium Graduation Experience, Orchestrated in Real-Time."**

Greenwich Ceremony là một hệ thống quản lý lễ tốt nghiệp toàn diện, được thiết kế và phát triển bởi một cá nhân **(Solo Full-stack Developer)** nhằm số hóa toàn bộ quy trình tổ chức lễ tốt nghiệp — từ lúc sinh viên đăng ký tham dự cho đến khi nhận bằng trên sân khấu. Hệ thống phục vụ cho **University of Greenwich Vietnam (FPT)** với **4 cơ sở** (HCM, Hà Nội, Đà Nẵng, Cần Thơ), kết hợp sức mạnh của **Vue 3**, **Node.js**, **PostgreSQL** và **Socket.io** để tạo ra một hệ sinh thái vận hành đồng bộ, theo dõi được mọi trạng thái theo thời gian thực.

---

## 📑 Mục lục

- [🏗️ Kiến trúc Hệ thống](#️-kiến-trúc-hệ-thống)
- [🛠️ Công nghệ sử dụng (Tech Stack)](#️-công-nghệ-sử-dụng-tech-stack)
- [📊 Cơ sở Dữ liệu (Database Design)](#-cơ-sở-dữ-liệu-database-design)
- [👤 Phân quyền & Vai trò (RBAC)](#-phân-quyền--vai-trò-rbac)
- [🏫 Cô lập Dữ liệu Đa Cơ sở (Multi-Campus Isolation)](#-cô-lập-dữ-liệu-đa-cơ-sở-multi-campus-isolation)
- [🧩 Các Module Chức năng](#-các-module-chức-năng)
- [⚡ Luồng công việc & Quy trình](#-luồng-công-việc--quy-trình)
- [🔐 Bảo mật & Hiệu năng](#-bảo-mật--hiệu-năng)
- [📁 Cấu trúc Dự án](#-cấu-trúc-dự-án)
- [🚀 Hướng dẫn Cài đặt & Chạy](#-hướng-dẫn-cài-đặt--chạy)
- [📊 Quy mô Dự án](#-quy-mô-dự-án)
- [🤵 Tác giả](#-tác-giả)

---

## 🏗️ Kiến trúc Hệ thống

Hệ thống được thiết kế theo mô hình **Client-Server**, tách biệt hoàn toàn Frontend và Backend, giao tiếp qua **REST API** (cho dữ liệu CRUD) kết hợp **WebSockets** (cho đồng bộ thời gian thực).

```
┌──────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Vue 3 + Vite)                       │
│                                                                      │
│   ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────────────┐   │
│   │  Student   │ │   Staff   │ │    MC     │ │      Admin        │   │
│   │  Portal    │ │  Portal   │ │  Console  │ │    Dashboard      │   │
│   └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └────────┬──────────┘   │
│         │              │              │                │              │
│         └──────────────┴──────────────┴────────────────┘              │
│                            │            │                            │
│                       REST API    WebSocket (Socket.io)               │
└────────────────────────────┼────────────┼────────────────────────────┘
                             │            │
┌────────────────────────────┼────────────┼────────────────────────────┐
│                    BACKEND (Node.js + Express)                        │
│                                                                      │
│   ┌──────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │
│   │  Auth    │  │  Controllers │  │   Socket.io  │  │ Middleware  │  │
│   │ (JWT +   │  │  (21 files)  │  │  Real-time   │  │ (RBAC +    │  │
│   │  Google) │  │              │  │  Engine      │  │ Campus ISO) │  │
│   └────┬─────┘  └──────┬───────┘  └──────┬───────┘  └────────────┘  │
│        │               │                 │                           │
│        └───────────────┴─────────────────┘                           │
│                            │                                         │
│                    ┌───────┴───────┐                                  │
│                    │  Prisma ORM   │                                  │
│                    └───────┬───────┘                                  │
│                            │                                         │
└────────────────────────────┼─────────────────────────────────────────┘
                             │
               ┌─────────────┴─────────────┐
               │     PostgreSQL (Supabase)  │
               │     21 Tables + 22 Enums  │
               └───────────────────────────┘

               ┌─────────────────────────────────────────┐
               │           EXTERNAL SERVICES             │
               │                                         │
               │  ☁️ Cloudinary  │  📧 Gmail SMTP        │
               │  (Media CDN)   │  (Nodemailer)          │
               │                │                        │
               │  🔑 Google OAuth│ 🤖 Gemini AI          │
               │  (Auth)        │  (Chatbot + Moderation)│
               └─────────────────────────────────────────┘
```

### Chi tiết luồng dữ liệu (Data Flow):

1. **Authentication Flow**: Người dùng đăng nhập qua Google OAuth 2.0 hoặc Email/Password → Backend xác thực → Kiểm tra Whitelist + Campus trong PostgreSQL → Cấp JWT Token → Frontend lưu token vào Pinia Store.
2. **Multi-Campus Isolation**: Mọi query DB đều được filter theo `campus` của người dùng đang đăng nhập. Staff/MC ở cơ sở HCM chỉ thấy dữ liệu HCM, không bao giờ thấy dữ liệu Hà Nội hay Đà Nẵng.
3. **Real-time Ceremony Flow**: Staff quét QR tại cổng → Backend cập nhật DB → Socket.io phát sóng `ceremony:ticket_scanned` → MC Console, Staff Monitor và Public Display đều cập nhật tức thì, không cần reload.
4. **Optimistic UI Pattern**: Khi MC bấm nút điều khiển → Giao diện cập nhật ngay lập tức (0ms) → API gọi ngầm ở background → WebSocket phát sóng kết quả đến tất cả client đang kết nối.

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

### Frontend — *The Experience Layer*

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| **Vue 3** | 3.5.x | Framework chính (Composition API + `<script setup>`) |
| **Vite** | 7.x | Build tool siêu nhanh (HMR < 50ms) |
| **Pinia** | 3.x | Quản lý trạng thái toàn cục (Auth Store, Theme Store) |
| **Vue Router** | 4.x | Điều hướng SPA + Navigation Guards phân quyền |
| **Tailwind CSS** | 3.4.x | Utility-first CSS framework |
| **Vue-i18n** | 9.x | Đa ngôn ngữ (Tiếng Anh / Tiếng Việt) |
| **Socket.io Client** | 4.8.x | Kết nối WebSocket thời gian thực |
| **Axios** | 1.13.x | HTTP client với interceptors tự động gắn JWT |
| **Chart.js + ApexCharts** | — | Biểu đồ thống kê analytics |
| **html5-qrcode** | 2.3.x | Quét mã QR qua camera thiết bị |
| **qr-code-styling** | 1.9.x | Tạo mã QR cá nhân hóa cho vé điện tử |
| **canvas-confetti** | 1.9.x | Hiệu ứng pháo hoa khi hoàn thành hành trình |
| **html2canvas** | 1.4.x | Chụp ảnh vé để tải xuống dưới dạng hình |
| **vuedraggable** | 4.1.x | Kéo & thả (Drag & Drop) quản lý hàng đợi |
| **VitePWA** | 1.3.x | Progressive Web App (offline + installable) |
| **@google/generative-ai** | 0.24.x | Tích hợp Gemini AI cho chatbot hỗ trợ |
| **@vueuse/core** | — | Composable utilities (IntersectionObserver...) |

### Backend — *The Brain*

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| **Node.js** | 18+ | Runtime JavaScript (ES Modules) |
| **Express.js** | 4.18.x | Web framework RESTful API |
| **Prisma ORM** | 5.22.x | Type-safe database client cho PostgreSQL |
| **Socket.io** | 4.6.x | WebSocket server xử lý kết nối thời gian thực |
| **JSON Web Token** | 9.x | Xác thực và phân quyền token-based |
| **google-auth-library** | 10.x | Xác minh Google OAuth token |
| **Nodemailer** | 6.9.x | Gửi email qua Gmail SMTP |
| **Cloudinary** | 1.41.x | Upload và quản lý media (ảnh profile, cover) |
| **node-cache** | 5.x | In-memory cache với TTL (giảm tải DB queries) |
| **Helmet** | 7.x | Bảo mật HTTP headers |
| **express-rate-limit** | 7.x | Chống brute-force và spam API |
| **ExcelJS / XLSX** | — | Import/Export danh sách sinh viên từ Excel |
| **bcryptjs** | 2.4.x | Hash mật khẩu |
| **QRCode** | 1.5.x | Tạo mã QR phía server |
| **compression** | 1.8.x | Nén response HTTP (gzip) |
| **multer** | — | Upload file (ảnh, Excel) |

### Infrastructure — *The Foundation*

| Dịch vụ | Vai trò |
|---|---|
| **PostgreSQL** (Supabase) | Cơ sở dữ liệu quan hệ chính |
| **Cloudinary** | CDN lưu trữ và tối ưu hóa ảnh |
| **Gmail SMTP** | Dịch vụ gửi email tự động (vé, thông báo, mời RSVP) |
| **Render** | Hosting Backend (Node.js) |
| **Vercel / Render Static** | Hosting Frontend (SPA) |
| **Google OAuth 2.0** | Đăng nhập bằng tài khoản Google |
| **Google Gemini AI** | Chatbot AI hỗ trợ sinh viên + Kiểm duyệt nội dung |

---

## 📊 Cơ sở Dữ liệu (Database Design)

Hệ thống sử dụng **PostgreSQL** được quản lý bởi **Prisma ORM**, bao gồm **21 bảng dữ liệu** và **22 enum** để đảm bảo tính toàn vẹn dữ liệu.

### Sơ đồ bảng chính (ERD Summary)

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────────┐
│    User      │──1:N──│  Registration    │──1:N──│ GownCollection  │
│  (Central)   │       │  (Đăng ký dự lễ) │       │ (Quản lý áo)    │
└──────┬───────┘       └──────────────────┘       └─────────────────┘
       │  campus ─────────────────────────────────────── [Multi-Campus Isolation]
       │
       ├──1:N──┌──────────────┐
       │       │   Ticket     │  (Vé điện tử + QR)
       │       └──────────────┘
       │
       ├──1:N──┌──────────────┐
       │       │ SeatBooking  │  (Đặt chỗ ngồi cho SV + khách)
       │       └──────────────┘
       │
       ├──1:N──┌──────────────┐
       │       │   Payment    │  (Thanh toán + Hoàn tiền)
       │       └──────────────┘
       │
       ├──1:N──┌────────────────┐
       │       │ProcessionQueue │  (Hàng đợi lên sân khấu)
       │       └────────────────┘
       │
       ├──1:N──┌──────────────┐      ┌──────────────┐
       │       │  ChatMessage │──N:1─│   ChatRoom   │
       │       └──────────────┘      └──────┬───────┘
       │                                   │
       ├──N:M──────────────────────────────── (qua RoomMember)
       │
       ├──1:N──┌──────────────┐      ┌──────────────┐
       │       │    Post      │──1:N─│   Comment    │
       │       └──────┬───────┘      └──────────────┘
       │              └──1:N─────────┌──────────────┐
       │                             │   PostLike   │
       │                             └──────────────┘
       │
       ├──1:N──┌────────────────┐
       │       │ Announcement   │  (Thông báo của Admin)
       │       └────────────────┘
       │
       ├──1:N──┌────────────────┐
       │       │  Notification  │  (Thông báo cá nhân real-time)
       │       └────────────────┘
       │
       ├──1:N──┌────────────────┐
       │       │GuestInvitation │  (Thư mời khách + RSVP)
       │       └────────────────┘
       │
       ├──1:N──┌──────────────┐
       │       │ PhotoGallery │  (Thư viện ảnh buổi lễ)
       │       └──────────────┘
       │
       └──1:N──┌──────────────┐
               │  AuditLog    │  (Nhật ký thao tác)
               └──────────────┘

       ┌──────────────────┐
       │ SystemSettings   │  (Cấu hình hệ thống theo campus — Standalone)
       └──────────────────┘
```

### Danh sách đầy đủ 21 bảng:

| # | Bảng | Mô tả | Quan hệ chính |
|---|---|---|---|
| 1 | **User** | Bảng trung tâm — lưu tất cả người dùng (SV, Staff, MC, Admin) với trường `campus` | Foreign Key của gần như mọi bảng |
| 2 | **Registration** | Đăng ký tham dự lễ tốt nghiệp + thông tin phụ huynh | User → Registration (1:N) |
| 3 | **Ticket** | Vé điện tử với mã QR duy nhất (Student / Guest) | User → Ticket (1:N) |
| 4 | **SeatBooking** | Đặt chỗ ngồi (chia theo khu vực, hàng, cặp ghế) | User → SeatBooking (1:N) |
| 5 | **GownCollection** | Quản lý thuê áo cử nhân (kích cỡ, đặt cọc, lịch nhận/trả) | User + Registration → GownCollection |
| 6 | **Payment** | Giao dịch thanh toán (chuyển khoản, QR, tiền mặt) | User → Payment (1:N) |
| 7 | **ProcessionQueue** | Hàng đợi diễu hành lên sân khấu nhận bằng | User → ProcessionQueue (1:N) |
| 8 | **ChatRoom** | Phòng chat (DM 1:1 hoặc Group nội bộ) | ChatRoom ↔ RoomMember ↔ User |
| 9 | **RoomMember** | Bảng trung gian quan hệ N:M giữa User và ChatRoom | Composite PK: (roomId, userId) |
| 10 | **ChatMessage** | Tin nhắn chat (hỗ trợ đính kèm) | User → ChatMessage, ChatRoom → ChatMessage |
| 11 | **Post** | Bài viết cộng đồng (Community Wall) — Staff đăng Announcement | User → Post (1:N) |
| 12 | **Comment** | Bình luận trên bài viết | Post → Comment (1:N) |
| 13 | **PostLike** | Lượt thích bài viết | Composite PK: (postId, userId) |
| 14 | **Announcement** | Thông báo chính thức từ Admin | User → Announcement (1:N) |
| 15 | **Notification** | Thông báo cá nhân gửi đến từng User real-time | User → Notification (1:N) |
| 16 | **GuestInvitation** | Lời mời khách dự lễ (có RSVP token) | User → GuestInvitation (1:N) |
| 17 | **PhotoGallery** | Thư viện ảnh buổi lễ | User → PhotoGallery (1:N) |
| 18 | **AuditLog** | Nhật ký mọi thao tác quan trọng (audit trail) | User → AuditLog (1:N) |
| 19 | **SystemSettings** | Cấu hình hệ thống theo campus (ngày lễ, deadline, địa điểm, venue capacity) | Standalone (theo campus) |
| 20 | **ChatRoom** | (xem #8) | — |
| 21 | **RoomMember** | (xem #9) | — |

### 22 Enum Types:

| Enum | Giá trị | Mục đích |
|---|---|---|
| `Role` | student, staff, admin, mc | Phân quyền người dùng |
| `AuthProvider` | local, google | Phương thức đăng nhập |
| `UserStatus` | active, inactive, suspended | Trạng thái tài khoản |
| `Campus` | HCM, HN, DN, CT | Cơ sở địa lý |
| `RegistrationStatus` | pending, confirmed, cancelled | Trạng thái đăng ký |
| `TicketType` | student, guest | Loại vé |
| `GownSize` | XS, S, M, L, XL, XXL, XXXL | Kích cỡ áo cử nhân |
| `GownCollectionStatus` | pending, scheduled, collected, returned | Trạng thái nhận/trả áo |
| `ProcessionQueueStatus` | waiting, ready, on_stage, completed, holding | Trạng thái hàng đợi sân khấu |
| `SeatBookingStatus` | booked, confirmed, cancelled | Trạng thái đặt ghế |
| `SeatType` | student, guest | Loại ghế |
| `PaymentType` | gown_rental, photo_package, additional_guest, graduation_package, other | Loại thanh toán |
| `PaymentMethod` | bank_transfer, cash, online, qr, card | Phương thức thanh toán |
| `PaymentStatus` | pending, completed, failed, refunded | Trạng thái giao dịch |
| `NotificationType` | info, urgent, warning, success, system, registrationUpdate, ticketScan, gownStatus | Loại thông báo |
| `NotificationModel` | Registration, Ticket, GownCollection, User | Model liên kết thông báo |
| `AnnouncementCategory` | urgent, updates, general | Danh mục thông báo |
| `TargetAudience` | student, staff, admin, mc, all | Đối tượng nhận thông báo |
| `GuestRelation` | parent, sibling, friend, other | Quan hệ với khách mời |
| `RsvpStatus` | pending, confirmed, declined | Trạng thái phản hồi thư mời |
| `PostStatus` | approved, flagged, rejected | Trạng thái kiểm duyệt bài viết |
| `PostCategory` | announcement, news, event, update | Danh mục bài viết |

---

## 👤 Phân quyền & Vai trò (RBAC)

Hệ thống áp dụng mô hình **Role-Based Access Control** với 4 vai trò, mỗi vai trò được **cô lập theo campus**:

| Vai trò | Quyền truy cập | Mô tả |
|---|---|---|
| 🎓 **Student** | Student Portal | Đăng ký, nhận vé, chọn ghế, thuê áo, thanh toán, chat hỗ trợ |
| 👔 **Staff** | Staff Portal (campus riêng) | Quét QR, quản lý logistics, giám sát lễ, hỗ trợ sinh viên, analytics — **chỉ thấy dữ liệu cơ sở của mình** |
| 🎤 **MC** | MC Console (campus riêng) | Điều khiển sân khấu, gọi sinh viên, quản lý hàng đợi, chat nội bộ |
| 🛡️ **Admin** | Admin Dashboard (campus riêng) | Quản lý toàn bộ: users, registrations, tickets, seats, settings, audit logs |

### Cơ chế phân quyền:
- **Middleware `protect`**: Xác thực JWT token trên mọi API route, lấy thông tin user + campus từ DB (cache 5 phút).
- **Middleware `authorize(...roles)`**: Kiểm tra vai trò người dùng trước khi cho phép truy cập endpoint.
- **Campus Isolation Layer**: Mọi controller đều filter dữ liệu theo `req.user.campus`. Không có fallback hardcoded.
- **Navigation Guards (Frontend)**: Vue Router kiểm tra role từ Pinia Auth Store trước khi render trang.

---

## 🏫 Cô lập Dữ liệu Đa Cơ sở (Multi-Campus Isolation)

Đây là một trong những tính năng kỹ thuật quan trọng nhất của hệ thống. Toàn bộ dữ liệu được phân vùng nghiêm ngặt theo 4 cơ sở: **HCM**, **HN (Hà Nội)**, **DN (Đà Nẵng)**, **CT (Cần Thơ)**.

### Nguyên tắc cô lập:

| Layer | Cơ chế |
|---|---|
| **Database** | Trường `campus` trong bảng `User` và `SystemSettings`. Mọi query JOIN đều filter `WHERE user.campus = $campus` |
| **Backend Controller** | Tất cả 21 controllers đều sử dụng `req.user.campus` để filter. Không có endpoint nào trả dữ liệu cross-campus |
| **Cache** | Cache key luôn bao gồm campus: `staff:dashboard_stats:HCM`, `seats:available:HN:staff`... |
| **Import Excel** | 2 lớp kiểm tra: Prefix mã SV + DB campus check |

### Bảng prefix mã số sinh viên theo cơ sở:

| Campus | Prefix được phép import |
|---|---|
| **HCM** | `GCS`, `GBS`, `GDS` |
| **HN** (Hà Nội) | `GCH`, `GBH`, `GDH` |
| **DN** (Đà Nẵng) | `GBD`, `GCD`, `GDD` |
| **CT** (Cần Thơ) | `GBC`, `GCC`, `GDC` |

> Nếu Admin ở cơ sở **HN** cố import sinh viên có mã `GCS12345` (prefix HCM) → hệ thống sẽ **từ chối** và hiển thị lỗi rõ ràng chỉ ra row bị lỗi và lý do.

### Danh sách controllers đã được kiểm tra cô lập:

| Controller | Campus Filter |
|---|---|
| `staffController` | ✅ Tất cả queries đều filter theo `req.user.campus` |
| `mcController` | ✅ `getStudentAttendance` filter campus |
| `seatController` | ✅ `getAvailableSeats`, `getAllBookings` đều filter campus |
| `importController` | ✅ 2-layer: prefix check + DB campus conflict check |
| `gownController` | ✅ `markAsCollected`, `markAsReturned` có campus authorization |
| `adminController` | ✅ `createStaffAccount` gán campus khi tạo Staff |
| `settingsController` | ✅ Settings riêng biệt theo campus |
| `exportController` | ✅ Export chỉ dữ liệu campus của người dùng |
| `postController` | ✅ Public API hỗ trợ `?campus=` param |
| `financeController` | ✅ Finance filter theo campus |
| `registrationController` | ✅ Campus filter đầy đủ |

---

## 🧩 Các Module Chức năng

### 🌐 Public Pages (Trang công khai — Không cần đăng nhập)

| Trang | Chức năng |
|---|---|
| **Landing Page** | Trang chủ premium với Campus Selector, Campus News feed (YouTube-style), Bento Grid, Gallery |
| **About** | Thông tin về trường và buổi lễ |
| **Programs** | Chương trình chi tiết của buổi lễ |
| **FAQ** | Câu hỏi thường gặp |
| **Contact** | Form liên hệ ban tổ chức |
| **RSVP Page** | Khách mời xác nhận tham dự qua token |
| **Privacy Policy** | Chính sách bảo mật |
| **Terms & Conditions** | Điều khoản sử dụng |
| **Post Detail** | Xem chi tiết bài viết cộng đồng |
| **Public Display** | Màn hình LED hiển thị tên sinh viên đang nhận bằng (live) |
| **404 Not Found** | Trang lỗi 404 |

#### 🗞️ Campus News Feed (YouTube-style) trên Landing Page:
- Hiển thị bài viết của Staff cơ sở được chọn
- Khi người dùng chọn cơ sở từ dropdown header → list bài viết cập nhật ngay lập tức
- Layout grid 4 cột kiểu YouTube: thumbnail 16:9, avatar author, tiêu đề, like/comment count, time ago
- Category badge màu sắc (announcement, news, event, update)
- Skeleton loading trong khi fetch
- Empty state khi cơ sở chưa có bài viết
- Click vào card → modal slide-up hiện toàn bộ nội dung
- Nút "Xem thêm bài viết" khi có nhiều trang (pagination)
- Campus quick-switch tabs (HCM / HN / ĐN / CT) riêng trong section

---

### 🎓 Student Portal — Hành trình 5 bước

Sinh viên trải qua một hành trình tuần tự (Journey) gồm 5 bước bắt buộc:

| Bước | Module | Mô tả chi tiết |
|---|---|---|
| **Bước 1** | 📋 Registration | Xác nhận tham dự, nhập thông tin cá nhân, chọn kích cỡ áo, khai báo phụ huynh |
| **Bước 2** | 🎫 E-Ticket | Hệ thống tự động tạo vé QR cá nhân hóa. SV có thể tải vé xuống dưới dạng hình ảnh |
| **Bước 3** | 💺 Seat Booking | Chọn chỗ ngồi trên sơ đồ ghế tương tác (cho SV + tối đa 2 khách mời) |
| **Bước 4** | 👔 Gown Collection | Đăng ký thuê áo cử nhân, đặt cọc, hẹn lịch nhận áo |
| **Bước 5** | 💳 Payment | Thanh toán qua QR/Chuyển khoản, upload biên lai, chờ xác nhận |

**18 trang trong Student Portal:**

| Trang | Chức năng |
|---|---|
| Dashboard | Tổng quan journey + tiến trình |
| Registration | Bước 1 — Đăng ký tham dự |
| Ticket | Bước 2 — Xem & tải vé QR |
| SeatBooking | Bước 3 — Chọn ghế |
| BookingConfirmation | Xác nhận đặt ghế thành công |
| GownCollection | Bước 4 — Đăng ký thuê áo |
| GownReturn | Trả áo sau buổi lễ |
| Payment | Bước 5 — Thanh toán |
| PaymentGateway | Cổng thanh toán QR/chuyển khoản |
| Community | Community Wall — đăng bài, like, comment |
| StudentChat | Chat 1:1 với Staff để được hỗ trợ |
| InvitationManager | Gửi thư mời RSVP cho người thân |
| Notifications | Lịch sử thông báo |
| Profile | Hồ sơ cá nhân + Career Spotlight |
| Settings | Cài đặt tài khoản, ngôn ngữ, dark mode |
| ChangePassword | Đổi mật khẩu |
| Help | Trợ giúp + FAQ tương tác |
| StudentLayout | Layout wrapper |

---

### 🏢 Staff Portal — Vận hành hiện trường

**13 trang trong Staff Portal (đã cô lập theo campus):**

| Module | Chức năng |
|---|---|
| 📊 **Dashboard** | Tổng quan thống kê campus: tổng SV, check-in rate, áo đã phát, gown collection rate |
| 📈 **Analytics** | Biểu đồ phân tích (đăng ký theo ngày, phân bố ngành, timeline 7 ngày) |
| 📱 **QR Scanner** | Quét vé QR bằng camera để check-in sinh viên/khách tại cổng |
| 👔 **Gown Collection** | Quản lý xuất/nhập áo cử nhân — chỉ sinh viên campus hiện tại |
| 📦 **Logistics** | Phát thiệp mời, vòng tay, xác nhận từng hạng mục |
| 💰 **Finance** | Quản lý thanh toán, xác nhận biên lai, xử lý hoàn tiền |
| 💺 **Seat Management** | Tổng quan sơ đồ ghế campus |
| 👥 **Student List** | Danh sách sinh viên campus + xuất Excel |
| 🖥️ **Ceremony Monitor** | Giám sát buổi lễ real-time |
| 💬 **Support Chat** | Trả lời tin nhắn hỗ trợ từ sinh viên |
| 📝 **Community Moderation** | Kiểm duyệt + đăng bài viết (Post Announcement) |
| 📥 **Import Management** | Import danh sách SV từ Excel (có campus validation 2 lớp) |
| ⚙️ **Settings** | Cài đặt tài khoản Staff |

---

### 🎤 MC Console — Stage Master (Điều khiển sân khấu)

**7 trang trong MC Console (đã cô lập theo campus):**

| Module | Chức năng |
|---|---|
| 📊 **Dashboard** | Tổng quan buổi lễ: thống kê nhanh, tiến trình diễu hành |
| 🎯 **Ceremony Control** | Bảng điều khiển chính: gọi SV lên sân khấu, Drag & Drop hàng đợi, Auto-Flow |
| ✅ **Student Attendance** | Danh sách SV đã check-in (filter theo campus MC) |
| 🔍 **Student Lookup** | Tra cứu nhanh thông tin sinh viên |
| 📢 **Internal Chat** | Chat nội bộ khẩn cấp giữa MC và Staff |
| ⚙️ **MC Settings** | Cấu hình giao diện MC |
| 🗺️ **MC Layout** | Layout wrapper |

**Đặc điểm kỹ thuật MC Console:**
- ⚡ **Zero-Latency (Optimistic UI)**: Mọi thao tác bấm nút phản hồi 0ms, API chạy ngầm.
- 🔄 **Auto-Flow Logic**: Bấm "Call" sinh viên mới → Tự động "Complete" sinh viên cũ. Không cần bấm thủ công.
- 🔊 **Ping Sound Alert**: Âm thanh cảnh báo khi có tin nhắn nội bộ.
- 🔒 **Campus Isolation**: MC chỉ thấy sinh viên và hàng đợi của cơ sở mình.

---

### 🛡️ Admin Dashboard — Quản trị hệ thống

**11 trang trong Admin Dashboard:**

| Module | Chức năng |
|---|---|
| 👥 **User Management** | CRUD người dùng, gán vai trò, tạo tài khoản Staff/MC |
| 📋 **Registration Management** | Duyệt/Từ chối đăng ký, xem chi tiết từng hồ sơ |
| 🎫 **Ticket Management** | Quản lý vé (cấp lại, hủy, xem trạng thái scan) |
| 💺 **Seat Management** | Quản lý toàn bộ sơ đồ ghế, reset/reassign ghế |
| 🗺️ **Seat Map Builder** | Công cụ thiết kế sơ đồ chỗ ngồi trực quan |
| 👥 **Student Management** | Xem và chỉnh sửa thông tin sinh viên |
| 👔 **Gown Config Builder** | Cấu hình các loại áo và quy định thuê |
| 📝 **Post Management** | Quản lý bài viết cộng đồng |
| 📜 **Audit Log** | Xem lịch sử tất cả thao tác quan trọng |
| ⚙️ **System Settings** | Cấu hình ngày lễ, deadline, địa điểm, venue capacity theo campus |
| ✏️ **Edit Student** | Chỉnh sửa chi tiết hồ sơ sinh viên |

---

### 📺 Public Display — Màn hình LED sân khấu

Một trang web riêng biệt được thiết kế để chiếu lên **màn hình LED lớn tại hội trường**:
- Hiển thị tên, ngành và ảnh sinh viên **đang được gọi lên nhận bằng**.
- Cập nhật tức thì qua WebSocket khi MC bấm "Call".
- Giao diện tối giản, phông chữ lớn, hiệu ứng animation ấn tượng.
- Không cần tương tác — chỉ hiển thị (Read-only display).

---

## 🤖 Các tính năng Trí tuệ nhân tạo (AI Features)

Dự án tích hợp sâu **Google Gemini API** nhằm tự động hóa và nâng cao trải nghiệm người dùng:

- 💬 **Trợ lý ảo AI (Floating Chatbot)**: Hỗ trợ sinh viên 24/7 giải đáp các câu hỏi về buổi lễ. Hỗ trợ song ngữ tự nhiên (Anh/Việt) và tự động chuyển sang chế độ dự phòng (Offline Mode) nếu máy chủ AI gặp sự cố.
- 🛡️ **Kiểm duyệt Nội dung tự động (AI Content Moderation)**: Sử dụng Gemini để tự động phát hiện và chặn các bài viết/bình luận tiêu cực trước khi hiển thị.
- 🚦 **Graceful Degradation**: Xử lý thông minh lỗi giới hạn truy cập (Rate Limit 429). Chatbot thông báo chờ lịch sự thay vì văng lỗi kỹ thuật.
- 🌍 **Cảnh báo Đa ngôn ngữ**: Hệ thống bắt mã lỗi từ AI và liên kết với vue-i18n để hiển thị cảnh báo đúng ngôn ngữ.

---

## ⚡ Luồng công việc & Quy trình

### 1. Luồng đăng ký & chuẩn bị (Trước buổi lễ)

```
Sinh viên đăng nhập (Google OAuth hoặc Email/Password)
        │
        ▼
Bước 1: Xác nhận tham dự → Chọn kích cỡ áo → Khai báo phụ huynh
        │
        ▼
Bước 2: Hệ thống tự tạo vé QR → SV tải vé về điện thoại
        │
        ▼
Bước 3: Chọn chỗ ngồi trên sơ đồ (cho SV + 2 khách mời)
        │
        ▼
Bước 4: Đăng ký thuê áo → Đặt cọc → Hẹn ngày nhận
        │
        ▼
Bước 5: Thanh toán → Upload biên lai → Staff xác nhận
        │
        ▼
    🎉 Hoàn thành hành trình! (Confetti animation)
```

### 2. Luồng vận hành ngày lễ (Real-time)

```
SV đến cổng → Staff quét QR vé (cùng campus)
        │
        ▼
Backend xác thực vé + campus → Cập nhật trạng thái "Checked In"
        │
        ▼
Socket.io phát sóng → MC Console nhận tín hiệu
        │
        ▼
MC thấy SV trong danh sách chờ → Bấm "Call to Stage"
        │
        ▼
SV cũ tự động chuyển sang "Completed" (Auto-Flow)
        │
        ▼
Tên SV mới hiển thị lên Public Display (Màn hình LED)
        │
        ▼
Staff Monitor đồng bộ tức thì → Điều phối SV tiếp theo
```

### 3. Luồng Import Sinh viên (Admin/Staff)

```
Admin tải file Excel lên
        │
        ▼
Layer 1: Kiểm tra prefix mã SV (GCS/GBS/GDS → HCM, v.v.)
        │ Sai prefix → Báo lỗi theo row, skip
        ▼
Layer 2: Kiểm tra DB — mã SV/email đã tồn tại campus khác?
        │ Cross-campus conflict → Báo lỗi chi tiết, skip
        ▼
Tạo/Cập nhật user với campus = campus của Admin đang import
        │
        ▼
Tạo/Cập nhật Registration tương ứng
        │
        ▼
Trả về kết quả: X thành công, Y thất bại (kèm chi tiết lỗi từng row)
```

---

## 🔐 Bảo mật & Hiệu năng

### Bảo mật

| Lớp bảo vệ | Chi tiết |
|---|---|
| **JWT Authentication** | Token-based auth, verify trên mọi request |
| **Google OAuth 2.0** | Không lưu mật khẩu Google, chỉ verify ID token |
| **Bcrypt Password Hashing** | Salt rounds = 10 cho mật khẩu local |
| **RBAC Middleware** | `authorize('admin', 'staff')` trên từng route |
| **Campus Isolation** | Tất cả queries đều filter theo campus, không có cross-campus leak |
| **Campus Import Validation** | 2-layer: Prefix check + DB conflict check |
| **Helmet** | Bảo vệ chống XSS, Clickjacking, MIME-sniffing |
| **CORS** | Whitelist origin cho phép |
| **Rate Limiting** | Giới hạn request/phút để chống DDoS và brute-force |
| **Input Validation** | Kiểm tra dữ liệu đầu vào trên mọi endpoint |
| **Audit Logging** | Ghi lại mọi thao tác quan trọng (ai, làm gì, lúc nào) |
| **AI Content Moderation** | Gemini AI kiểm duyệt bài viết và bình luận |

### Hiệu năng

| Kỹ thuật | Chi tiết |
|---|---|
| **In-Memory Cache** | `node-cache` với TTL — cache key luôn bao gồm campus để tránh data leak |
| **Bulk DB Operations** | `createMany`, `updateMany` thay vì loop queries trong import/export |
| **Optimistic UI** | Giao diện cập nhật ngay (0ms), không chờ API response |
| **Non-blocking API Calls** | MC/Staff actions fire-and-forget, không block UI thread |
| **Database Indexing** | Composite indexes trên `status`, `userId`, `queueNumber`, `campus` |
| **HTTP Compression** | `compression` middleware nén response gzip |
| **Code Splitting** | Vite `manualChunks` tách vendor (vue, charts, qr, utils) |
| **PWA + Service Worker** | Workbox caching cho assets, ảnh cache 30 ngày |
| **WebSocket Transport** | Ưu tiên `websocket` transport, fallback `polling` |
| **Lazy Loading** | Vue Router lazy-load tất cả views (`() => import(...)`) |
| **Pagination** | API phân trang (page/limit) cho các list lớn |

---

## 📁 Cấu trúc Dự án

```
greenwich-ceremony/
├── frontend/                          # Vue 3 + Vite SPA
│   ├── public/                        # Static assets, PWA icons
│   ├── src/
│   │   ├── assets/styles/             # main.css (Tailwind + custom)
│   │   ├── components/                # 22 thư mục component theo feature
│   │   │   ├── admin/                 # Admin-specific components
│   │   │   ├── analytics/             # Charts & statistics
│   │   │   ├── booking/               # Seat booking components
│   │   │   ├── ceremony-monitor/      # Staff ceremony monitoring
│   │   │   ├── chat/                  # Chat UI components
│   │   │   ├── common/                # Shared components (Alert, Loading...)
│   │   │   ├── community/             # Community wall components
│   │   │   ├── dashboard/             # Dashboard cards & widgets
│   │   │   ├── finance/               # Finance management
│   │   │   ├── gown/                  # Gown collection components
│   │   │   ├── landing/               # Landing page sections + LandingFooter
│   │   │   ├── payment-gateway/       # Payment processing
│   │   │   ├── profile/               # User profile
│   │   │   ├── qr-scanner/            # QR scanning components
│   │   │   ├── registration/          # Registration form steps
│   │   │   ├── seat/                  # Seat map & selection
│   │   │   ├── settings/              # Settings panels
│   │   │   ├── staff/                 # Staff-specific components
│   │   │   ├── staff-dashboard/       # Staff dashboard widgets
│   │   │   ├── student-list/          # Student list table
│   │   │   ├── support-chat/          # Support chat components
│   │   │   └── ticket/                # Ticket generation & display
│   │   ├── composables/               # Vue 3 Composables (business logic)
│   │   │   ├── admin/                 # Admin composables
│   │   │   ├── common/                # Shared composables
│   │   │   ├── mc/                    # MC ceremony control logic
│   │   │   ├── staff/                 # Staff monitor logic
│   │   │   └── student/               # Student journey logic
│   │   ├── i18n/                      # Internationalization (EN/VI)
│   │   ├── router/                    # Vue Router + Navigation Guards
│   │   ├── services/                  # API client + Socket service
│   │   ├── stores/                    # Pinia stores (auth, theme...)
│   │   └── views/                     # Page-level components (59 trang)
│   │       ├── admin/                 # 11 Admin pages
│   │       ├── auth/                  # LoginPage, ForgotPassword
│   │       ├── live/                  # PublicDisplay (LED screen)
│   │       ├── mc/                    # 7 MC pages
│   │       ├── public/                # 11 Public pages (Landing + 10)
│   │       ├── staff/                 # 13 Staff pages
│   │       └── student/               # 18 Student pages
│   ├── vite.config.js                 # Vite config (proxy, PWA, chunks)
│   ├── tailwind.config.js             # Tailwind CSS config
│   └── package.json
│
├── backend/                           # Node.js + Express API
│   ├── src/
│   │   ├── app.js                     # Entry point (Express + Socket.io setup)
│   │   ├── prisma.js                  # Prisma client singleton
│   │   ├── config/                    # JWT, Cloudinary, Email config
│   │   ├── controllers/               # 21 controller files
│   │   │   ├── authController.js      # Google OAuth + Local Auth + JWT
│   │   │   ├── registrationController.js  # Journey steps + campus isolation
│   │   │   ├── mcController.js        # Stage control + queue (campus isolated)
│   │   │   ├── staffController.js     # Staff operations (campus isolated)
│   │   │   ├── seatController.js      # Seat booking logic (campus isolated)
│   │   │   ├── ticketController.js    # QR ticket generation
│   │   │   ├── chatController.js      # Messenger-style chat
│   │   │   ├── scanController.js      # QR code scanning
│   │   │   ├── paymentController.js   # Payment processing (campus isolated)
│   │   │   ├── importController.js    # Excel import (2-layer campus validation)
│   │   │   ├── exportController.js    # Excel export (campus isolated)
│   │   │   ├── postController.js      # Community posts (public + campus param)
│   │   │   ├── adminController.js     # Admin CRUD (campus isolated)
│   │   │   ├── gownController.js      # Gown management (campus check)
│   │   │   ├── gownCollectionController.js  # Student gown scheduling
│   │   │   ├── financeController.js   # Finance (campus isolated)
│   │   │   ├── settingsController.js  # System settings per campus
│   │   │   ├── notificationController.js # Real-time notifications
│   │   │   ├── invitationController.js   # Guest RSVP invitations
│   │   │   ├── aiController.js        # Gemini AI chatbot + moderation
│   │   │   └── contactController.js   # Contact form
│   │   ├── middleware/
│   │   │   └── auth.js                # protect + authorize + campus cache
│   │   ├── routes/                    # 22 route files
│   │   ├── socket/                    # Socket.io event handlers
│   │   └── utils/
│   │       ├── cache.js               # In-memory cache (TTL, campus-keyed)
│   │       ├── emailService.js        # Nodemailer + Gmail SMTP
│   │       ├── auditLogger.js         # Audit trail logging
│   │       ├── moderation.js          # AI content moderation (Gemini)
│   │       ├── generateQR.js          # QR code generation
│   │       └── journeyHelpers.js      # Student journey state machine
│   ├── prisma/
│   │   └── schema.prisma              # Database schema (21 tables, 22 enums)
│   └── package.json
│
├── mobile/                            # (Future) React Native mobile app
├── terraform/                         # Infrastructure as Code
├── assets/                            # Documentation images & diagrams
└── README.md                          # ← Bạn đang đọc file này
```

---

## 🚀 Hướng dẫn Cài đặt & Chạy

### Yêu cầu hệ thống
- **Node.js** >= 18.x
- **PostgreSQL** (hoặc Supabase)
- **Git**

### 1. Clone dự án

```bash
git clone https://github.com/Aninhsitinh/Greenwich-Ceremony.git
cd Greenwich-Ceremony
```

### 2. Cài đặt Backend

```bash
cd backend
npm install
```

Tạo file `.env` với nội dung:

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
JWT_SECRET="your_jwt_secret"
GOOGLE_CLIENT_ID="your_google_client_id"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
SMTP_USER="your_email@gmail.com"
SMTP_PASS="your_app_password"
GEMINI_API_KEY="your_gemini_api_key"
```

Chạy Prisma migration:

```bash
npx prisma generate
npx prisma db push
```

Khởi động server:

```bash
npm run dev    # Development (nodemon)
npm start      # Production
```

### 3. Cài đặt Frontend

```bash
cd frontend
npm install
```

Tạo file `.env`:

```env
VITE_API_URL=/api
VITE_GOOGLE_CLIENT_ID="your_google_client_id"
```

Khởi động:

```bash
npm run dev    # Development server tại https://localhost:3000
npm run build  # Production build
```

---

## 📊 Quy mô Dự án

| Chỉ số | Con số |
|---|---|
| **Tổng số trang (Views)** | 59 trang |
| **Admin views** | 11 trang |
| **Staff views** | 13 trang |
| **MC views** | 7 trang |
| **Student views** | 18 trang |
| **Public views** | 11 trang (+ Live display) |
| **Số component** | 22 thư mục component |
| **Số controller (Backend)** | 21 controllers |
| **Số route file** | 22 route files |
| **Số bảng Database** | 21 bảng |
| **Số Enum** | 22 enum types |
| **Vai trò phân quyền** | 4 (Student, Staff, MC, Admin) |
| **Số cơ sở hỗ trợ** | 4 (HCM, HN, DN, CT) |
| **Ngôn ngữ hỗ trợ** | 2 (Tiếng Việt, Tiếng Anh) |
| **Giao thức giao tiếp** | REST API + WebSocket (Socket.io) |
| **Môi trường deploy** | Render (Backend) + Vercel (Frontend) |

---

## 📋 Nhật ký cập nhật gần đây (Changelog)

### v2.5 — Tháng 8/2026
- ✅ **Multi-Campus Isolation hoàn chỉnh**: Toàn bộ 21 controllers đã được kiểm tra và fix campus isolation
- ✅ **Import Excel 2-layer campus validation**: Kiểm tra prefix mã SV (GCS→HCM, GCH→HN, v.v.) + kiểm tra DB conflict
- ✅ **Campus News Feed (YouTube-style)** trên Landing Page: Grid 4 cột, thumbnail, avatar, like/comment, time ago, skeleton loading, empty state, post modal, "Xem thêm"
- ✅ **Alert.vue fix**: Hỗ trợ prop `variant` (alias của `type`), fix dark mode colors (white text on solid dark bg), support `<slot>` content
- ✅ **postController refactor**: Hỗ trợ `?campus=` query param cho public access + pagination
- ✅ **Staff createStaffAccount**: Tự động gán campus của Admin vào tài khoản Staff mới
- ✅ **GownController campus check**: `markAsCollected` và `markAsReturned` verify campus trước khi xử lý
- ✅ **SeatController**: Fix cache key hardcoded HCM fallback + systemSettings campus filter
- ✅ **GownCollectionController**: Xóa duplicate `prisma.user.update()` call

---

## 🤵 Tác giả

**Phan Công Duy Khương**

| | |
|---|---|
| 🎓 Trường | University of Greenwich Vietnam (FPT) |
| 🆔 Mã sinh viên | GCS230042 |
| 📧 Email | khuongpcdgcs230042@fpt.edu.vn |
| 💼 Vai trò | Full-stack Developer (Solo) |
| 🛠️ Công nghệ chính | Vue 3 · Node.js · PostgreSQL · Socket.io · Prisma |

---

<p align="center">
  <i>Dự án được thiết kế và phát triển với niềm đam mê dành cho<br/>
  <b>Greenwich Vietnam Graduation Ceremony 2026</b> 🎓</i>
</p>

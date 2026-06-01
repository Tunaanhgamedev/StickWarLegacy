# Stick Commander: Legions of Shadow

**Stick Commander: Legions of Shadow** là tựa game chiến thuật thời gian thực (RTS) người que màn hình ngang, được tái cấu trúc hoàn toàn trên nền tảng **React**, **Vite**, **Tailwind CSS** và **HTML5 Canvas 2D**. 

Trò chơi mang lại trải nghiệm điều binh khiển tướng chân thực, mượt mà ở tốc độ 60 FPS cùng hiệu ứng âm thanh tổng hợp trực tiếp từ WebAudio API.

---

## 🎮 Hướng Dẫn Điều Khiển

*   **Cuộn Camera**: Phím mũi tên sang Trái/Phải hoặc phím `A` / `D` để di chuyển camera trên bản đồ.
*   **Cuộn nhanh**: Nhấn hoặc kéo rê chuột trên **Bản Đồ Nhỏ (Minimap)** ở trung tâm phía trên màn hình để chuyển góc nhìn tức thì đến vị trí mong muốn.
*   **Lệnh Trận Thế**:
    *   `Q` hoặc nút **Phòng Thủ**: Rút quân về bảo vệ tượng đài phe ta.
    *   `E` hoặc nút **Tấn Công**: Tiến công tiêu diệt lực lượng địch và công phá tượng đối thủ.
    *   **Đặt cờ Tập kết**: Nhấp chuột trái vào bất kỳ vị trí nào trên đất để đặt điểm tập kết khi ở trạng thái Phòng Thủ.
*   **Mua Quân nhanh**: Nhấn các phím từ `1` đến `5` tương ứng để tuyển mộ:
    1.  `1` - Thợ Mỏ (Miner)
    2.  `2` - Kiếm Sĩ (Swordsman)
    3.  `3` - Thương Thủ (Spearman)
    4.  `4` - Cung Thủ (Archer)
    5.  `5` - Khổng Lồ (Giant)

---

## 🛠️ Công Nghệ Phát Triển

*   **React 19 & Vite**: Quản lý vòng đời trò chơi và kết xuất UI giao diện nhanh chóng, mượt mà.
*   **Tailwind CSS**: Thiết kế giao diện bóng bẩy với phong cách kính mờ (glassmorphism) hiện đại và tông màu tối sang trọng.
*   **HTML5 Canvas**: Sử dụng thuật toán vẽ vector để vẽ xương nhân vật (skeletal rig) và chuyển động ragdoll khi nhân vật ngã xuống.
*   **WebAudio API**: Tổng hợp âm thanh kỹ thuật số trực tiếp bằng mã nguồn (code-based audio synthesis), không cần tải file MP3 bên ngoài.

---

## 🚀 Khởi Chạy Dự Án

### Yêu Cầu Hệ Thống
*   Cài đặt **Node.js** (phiên bản 18 trở lên).

### Các Bước Cài Đặt

1.  Cài đặt các gói phụ thuộc:
    ```bash
    npm install
    ```

2.  Chạy server phát triển (Development):
    ```bash
    npm run dev
    ```

3.  Đóng gói bản chính thức (Production build):
    ```bash
    npm run build
    ```

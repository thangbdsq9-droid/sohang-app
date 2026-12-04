// Cấu hình app. Điền 2 phần dưới sau khi tạo tài khoản (xem HUONG-DAN.md).
// Để trống thì app chạy chế độ thử: dữ liệu chỉ lưu trên máy đang dùng.
window.SOHANG_CONFIG = {
  // Khóa Google Maps (Google Cloud > APIs & Services > Credentials).
  // Nhớ giới hạn khóa theo địa chỉ web của app (HTTP referrers).
  googleMapsApiKey: "",

  // Cấu hình Firebase (Firebase console > Project settings > Your apps > Web app > Config).
  // Ví dụ: { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", appId: "..." }
  firebase: null,

  // Chỉ những email này được đăng nhập (để trống = ai đăng nhập cũng được, mỗi người có kho riêng).
  allowedEmails: []
};

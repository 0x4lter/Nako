# NAKO — Lâu Đài Bóng Đêm
Quà Noel dark gothic dành cho **công chúa Ngọc Anh**, dẫn chuyện bởi **Tomie**.

- Web: https://0x4lter.github.io/Nako/
- Repo: https://github.com/0x4lter/Nako
- Nhập `Ngọc Anh`, `ngoc anh` hoặc `ngocanh` tại cổng.
- Ảnh mới: `assets/portrait.jpg`, sao chép nguyên bản từ ảnh người dùng chỉ định (1737 × 3088).
- Chibi theo ảnh: tóc đen dài, mái ngang, áo đen tay dài; tạo mới 6 tư thế, 8 bước đi ôm hoa hồng đỏ và 1 tư thế dừng.
- Tomie: tóc đen thẳng, nốt ruồi dưới mắt trái, váy gothic và hoa hồng làm điểm phát phép. Không dùng hình Usagi trong runtime.
- Lâu đài dựng lại bằng canvas: đá tối, vòm nhọn, kính hoa hồng, rèm đỏ trầm, gương nứt, nến, mạng nhện, sương mù.
- Dơi và quạ: bay ngoài cửa sổ, quạ đậu trên bệ đá; cảnh trời có 20 dơi và 6 quạ với nhịp cánh riêng.
- Ông già Noel mới: minh họa chi tiết, xe đỏ trầm chạm bạc và hai tuần lộc; render ở độ phân giải hiển thị để giữ nét, không qua lớp pixel thấp.
- Giữ luồng ảnh → chữ → chibi → tặng hoa → cửa sổ → Santa bay và viết THE END → credit. Giữ tiếng “ho ho ho”, tắt tiếng và diễn lại.
- Không dùng chương sinh nhật hay form điều ước. Không gửi dữ liệu tới backend cũ.

## Chạy và kiểm tra
```powershell
npm start
npm run build:assets
npm test
npm run test:motion -- --record
npm run test:browser -- --story
```
Mở http://127.0.0.1:8123/ hoặc mở trực tiếp `index.html`. Toàn bộ ảnh/âm thanh runtime nhúng trong `js/assets.data.js`, không tải thư viện ngoài.

## Ảnh tạo bằng image_gen tích hợp
- `assets/chibi-sheet.png` → `chibi-frames.png` + JSON.
- `assets/chibi-walk-sheet-v3.png` + `chibi-walk-rest-v3.png` → `chibi-walk-frames.png` + JSON.
- `assets/tomie-src.png` → `tomie-128.png`; điểm phát phép đo từ hoa hồng, lưu trong `tomie.json`.
- `assets/santa-sleigh-source.png` → `santa-sleigh.png` (1024 px, nền trong suốt).
- Prompt chính xác lưu trong `chibi-generation.json`, `chibi-walk-generation.json`, `tomie-generation.json`, `santa-generation.json`.

Script đóng gói chỉ tìm khoảng trong suốt, cắt và căn khung nguyên người; không cắt ghép chân. Chọn bước theo quãng đường để không phụ thuộc FPS. Các script vẽ vector cũ không được dùng cho bản này.

Tomie là nhân vật của Junji Ito; tham chiếu đặc điểm nhân vật: [VIZ — Tomie](https://www.viz.com/manga-books/manga/junji-ito/product/4988). Hình minh họa trong project được tạo mới, không lấy trang truyện.

## Chuyển động và hiệu năng
Kiến trúc được render một lần khi resize. Sương, đàn chim và nến có số lượng giới hạn; vị trí tính theo thời gian. `prefers-reduced-motion` giữ sương và đàn chim đứng yên, bỏ lóe sáng; cốt truyện vẫn chạy. Santa, chữ và âm thanh dùng một đồng hồ cảnh, resize không phát lại tiếng cười.

`.private`, `.shots`, `.test-data`, log, credential và các bản ghi kiểm thử không được đưa vào bản phát hành. Không chỉnh các helper thử nghiệm chưa theo dõi có sẵn.

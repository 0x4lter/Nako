# ✧ Lâu Đài Phép Thuật — Trần Linh · 28/09

Bản hiện tại chỉ giữ **stage 1 nguyên bản**: console phép thuật → Usagi xuất hiện → triệu hồi ảnh → ảnh tan thành chữ → xoáy phép thuật → ghép chân dung → encore, bó hoa → pháo hoa `THE END` → credit.

- Người nhận: **Trần Linh**
- Ngày: **28/09**
- Linh vật dẫn chuyện: **Usagi Pháp Sư**
- Ảnh nguồn: `assets/portrait.jpg` (ảnh `IMG_1214.jpg` người dùng vừa cung cấp)
- Sprite: `assets/usagi-src.png`, bản pixel chạy thật `assets/usagi-128.png`
- Chương sinh nhật/cung hoàng đạo và form điều ước đã được gỡ khỏi bản này.

## Chạy thử

```powershell
npm start
# http://127.0.0.1:8123/
```

Cổng chấp nhận `Trần Linh`, `tran linh`, `TRAN LINH`, `tranlinh`; tên khác bị từ chối.
Trang vẫn có thể mở trực tiếp qua `file://` vì ảnh và sprite được nhúng trong `js/assets.data.js`.

## Cập nhật ảnh và Usagi

- Thay ảnh ở `assets/portrait.jpg`, rồi chạy `node tools/embed.js`.
- Asset Usagi đầy đủ nằm ở `assets/usagi-src.png`. Muốn dựng lại các bản pixel:

```powershell
node tools/prep-kitty.js
node tools/embed.js
```

`js/kitty.js` giữ tên module cũ để không làm gãy bộ điều khiển animation, nhưng hình ảnh hiển thị là Usagi. Sprite Usagi được tạo bằng công cụ sinh ảnh tích hợp, nền trong suốt, sau đó hạ mẫu thành pixel art 128×128.

## Kiểm thử

```powershell
npm test
npm run test:browser
npm run test:shots
```

- `npm test`: kiểm tra ảnh mới được nhúng, tên/ngày/linh vật đúng và chỉ còn luồng stage 1.
- `npm run test:browser`: mở Edge thật, thử tên cũ (bị từ chối), nhập Trần Linh (được chấp nhận), kiểm tra Usagi và chân dung chạy.
- `npm run test:shots`: chụp các nhịp show vào `.shots/` và đi trọn đến credit.

## Tệp chính

```text
index.html              trang stage 1
css/style.css           giao diện console, sân khấu, credit
js/main.js              kịch bản và điều phối show
js/terminal.js          cổng danh tính Trần Linh
js/assets.data.js       ảnh Trần Linh + Usagi + chibi được nhúng
js/kitty.js             100 frame animation cho sprite Usagi
js/mosaic.js            dựng chân dung bằng chuỗi “tranlinh”
assets/portrait.jpg     ảnh mới
assets/usagi-src.png    Usagi nền trong suốt bản nguồn
assets/usagi-128.png    sprite runtime
```

Các tệp của chương sinh nhật và backend điều ước chỉ còn trong lịch sử Git, không còn trong cây mã hiện tại.

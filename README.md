# ✧ Lâu Đài Phép Thuật — mùa Noel của công chúa Trần Linh

Bản hiện tại chỉ giữ **stage 1 nguyên bản**: console phép thuật → Usagi xuất hiện → triệu hồi ảnh → ảnh tan thành chữ → xoáy phép thuật → ghép chân dung → encore, bó hoa → pháo hoa `THE END` → credit.

- Người nhận: **Công chúa Trần Linh**
- Dịp tặng quà: **Noel sắp tới**, không dùng ngày sinh làm lý do biểu diễn.
- Linh vật dẫn chuyện: **Usagi Pháp Sư**
- Ảnh nguồn: `assets/portrait.jpg` (ảnh `IMG_1214.jpg` người dùng vừa cung cấp)
- Sprite: `assets/usagi-src.png`, bản pixel chạy thật `assets/usagi-128.png`
- Chibi mới theo đúng ảnh Trần Linh: tóc đen dài, băng đô xanh, áo len xanh, quần và túi màu kem; đủ tư thế đứng, chớp mắt, đi lại và ôm hoa.
- Chương sinh nhật/cung hoàng đạo và form điều ước đã được gỡ khỏi bản này.
- Lời thoại dùng **thần thiếp – người**; cổng chào **CÔNG CHÚA TRẦN LINH ĐÃ TỚI**.
- Phòng có cây thông, vòng nguyệt quế, quà, tất Noel và dây đèn ấm. Tuyết rơi ngoài cửa sổ và trên mái lâu đài ở cảnh cuối; tôn trọng giảm chuyển động.

**Trang online:** https://0x4lter.github.io/tranlynhh/

**Repo:** https://github.com/0x4lter/tranlynhh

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

## Chibi Trần Linh

`assets/chibi-sheet.png` là bộ 6 tư thế mới được tạo bằng công cụ sinh ảnh tích hợp,
dùng chính `assets/portrait.jpg` làm ảnh tham chiếu. Nhân vật giữ tóc dài đen, băng đô
xanh, áo len xanh đan vặn thừng, quần kem và túi đeo vai kem dây vàng. Tư thế ôm hoa
có sẵn hồng, tulip và lily; không vẽ đè bằng tọa độ của chibi váy trắng cũ.

```powershell
node tools/sheet-cut.js
node tools/embed.js
```

Lệnh đầu đóng gói 3 tư thế đứng/chớp mắt, 2 bước đi và 1 tư thế ôm hoa thành
`assets/chibi-frames.png` + `assets/chibi-frames.json`. Tất cả dùng cùng kích thước
khung và mốc chân nên không đổi tỉ lệ khi chuyển động. Sprite tĩnh dùng để ghép chữ
và ảnh trong credit cũng lấy từ bộ mới. Prompt gốc: `assets/chibi-generation.json`.

## Kiểm thử

```powershell
npm test
npm run test:browser
npm run test:browser -- --story
npm run test:shots
```

- `npm test`: kiểm tra ảnh mới được nhúng, tên/ngày/linh vật đúng và chỉ còn luồng stage 1.
- `npm run test:browser`: mở Edge thật, thử tên cũ (bị từ chối), nhập Trần Linh (được chấp nhận), kiểm tra Usagi và chân dung chạy.
- `npm run test:browser -- --story`: kiểm tra thêm ghép chữ, hiện chibi mới, tặng hoa, đi lại và credit; ảnh kiểm chứng trong `.shots/tranlynhh-*.png`.
- `npm run test:shots`: chụp các nhịp show vào `.shots/` và đi trọn đến credit.

## Tệp chính

```text
index.html              trang stage 1
css/style.css           giao diện console, sân khấu, credit
js/main.js              kịch bản và điều phối show
js/noel.js              trang trí pixel-art Noel + đèn và tuyết
js/terminal.js          cổng danh tính Trần Linh
js/assets.data.js       ảnh Trần Linh + Usagi + chibi được nhúng
js/kitty.js             100 frame animation cho sprite Usagi
js/mosaic.js            dựng chân dung bằng chuỗi “tranlinh”
assets/portrait.jpg     ảnh mới
assets/usagi-src.png    Usagi nền trong suốt bản nguồn
assets/usagi-128.png    sprite runtime
assets/chibi-sheet.png  6 tư thế chibi mới từ ảnh Trần Linh
assets/chibi-frames.png atlas dùng trong animation và ghép chữ
```

Các tệp của chương sinh nhật và backend điều ước chỉ còn trong lịch sử Git, không còn trong cây mã hiện tại.

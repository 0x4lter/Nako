# ✧ Lâu Đài Phép Thuật — mùa Noel của công chúa Trần Linh

Bản hiện tại chỉ giữ **stage 1**: console phép thuật → Usagi xuất hiện → triệu hồi ảnh → ảnh tan thành chữ → xoáy phép thuật → ghép chân dung → encore, bó hoa → đi tới cửa sổ → ông già Noel bay qua, viết `THE END` bằng vệt sao → credit.

- Người nhận: **Công chúa Trần Linh**
- Dịp tặng quà: **Noel sắp tới**, không dùng ngày sinh làm lý do biểu diễn.
- Linh vật dẫn chuyện: **Usagi Pháp Sư**
- Ảnh nguồn: `assets/portrait.jpg` (ảnh `IMG_1214.jpg` người dùng vừa cung cấp)
- Sprite: `assets/usagi-src.png`, bản pixel chạy thật `assets/usagi-128.png`
- Chibi mới theo đúng ảnh Trần Linh: tóc đen dài, băng đô xanh, áo len xanh, quần và túi màu kem; đủ tư thế đứng, chớp mắt, đi lại và ôm hoa.
- Chương sinh nhật/cung hoàng đạo và form điều ước đã được gỡ khỏi bản này.
- Lời thoại dùng **thần thiếp – người**; cổng chào **CÔNG CHÚA TRẦN LINH ĐÃ TỚI**.
- Phòng có cây thông, vòng nguyệt quế, quà, tất Noel và dây đèn ấm. Tuyết rơi ngoài cửa sổ và trên mái lâu đài ở cảnh cuối; tôn trọng giảm chuyển động.
- Chibi đi bằng rig hai khớp chân liên tục, bám quãng đường di chuyển thay vì đổi hai ảnh khác góc. Khuôn mặt, tóc và bó hoa giữ nguyên; chân chống trụ không trượt theo sàn.
- Cảnh cuối có ông già Noel ngồi xe trượt tuyết, quà và hai tuần lộc chuyển động. `THE END` hiện từ trái sang phải **sau đuôi xe**, không hiện trước; credit đợi ông già Noel bay hết rồi mới chạy.
- Tiếng **“ho ho ho”** được nhúng sẵn, phát một lần khi ông già Noel vào khung hình; nút tắt tiếng áp dụng ngay cả khi đang phát. Chạy lại show sẽ dừng tiếng cũ.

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

Lệnh đầu đóng gói 3 tư thế đứng/chớp mắt, 2 tư thế đi tham chiếu và 1 tư thế ôm hoa thành
`assets/chibi-frames.png` + `assets/chibi-frames.json`. Tất cả dùng cùng kích thước
khung và mốc chân nên không đổi tỉ lệ khi chuyển động. Sprite tĩnh dùng để ghép chữ
và ảnh trong credit cũng lấy từ bộ mới. Prompt gốc: `assets/chibi-generation.json`.

Hai ảnh bước đi vẫn được giữ trong nguồn, nhưng runtime **không đổi qua lại** hai ảnh
này nữa. `js/gait.js` tính chu kỳ chân theo quãng đường; `js/chibi.js` vẽ đùi, cẳng
chân và bàn chân có khớp từ chính texture quần kem của tư thế ôm hoa. Đầu/thân trên
không đổi góc hay kích thước và hoa không biến mất khi di chuyển.

## Đoạn kết Noel và âm thanh

`js/santa.js` vẽ pixel-art trực tiếp bằng canvas, không cần ảnh/CDN bên ngoài.
Một đồng hồ cảnh duy nhất điều khiển xe bay và mặt nạ chữ trong `js/sky.js`.
Resize không chạy lại chuyến bay hay phát lại tiếng cười. Chế độ giảm chuyển động
giữ chuyển cảnh chậm, bỏ nhún lắc, vệt sao nhấp nháy và động tác chân tuần lộc.

Âm thanh: `assets/audio/santa-ho-ho-ho.wav`, PCM mono 22050 Hz, đã render bằng
Windows System.Speech / Microsoft David Desktop (SSML “Ho … ho … ho”), phát trầm
hơn ở tốc độ 0.9. Không cần dịch vụ TTS hoặc quyền micro khi xem trang. Tạo lại
asset trên Windows (không cần thực hiện để chạy trang):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/make-santa-voice.ps1
node tools/embed.js
```

## Kiểm thử

```powershell
npm test
npm run test:browser
npm run test:browser -- --story
npm run test:motion
npm run test:shots
```

- `npm test`: kiểm tra ảnh mới được nhúng, tên/ngày/linh vật đúng và chỉ còn luồng stage 1.
- `npm run test:browser`: mở Edge thật, thử tên cũ (bị từ chối), nhập Trần Linh (được chấp nhận), kiểm tra Usagi và chân dung chạy.
- `npm run test:browser -- --story`: kiểm tra thêm ghép chữ, hiện chibi mới, tặng hoa, đi lại và credit; ảnh kiểm chứng trong `.shots/tranlynhh-*.png`.
- `npm run test:motion`: Edge thật kiểm tra nhiều pha bước chân, xe Noel/chữ đồng bộ, đọc và render WAV thực, tắt tiếng, reset, phát lại, resize và mở trực tiếp `file://`; ảnh kiểm chứng trong `.shots/santa-*.png` và `.shots/chibi-walk-cycle.png`.
- `npm run test:shots`: chụp các nhịp show vào `.shots/` và đi trọn đến credit.

## Tệp chính

```text
index.html              trang stage 1
css/style.css           giao diện console, sân khấu, credit
js/main.js              kịch bản và điều phối show
js/noel.js              trang trí pixel-art Noel + đèn và tuyết
js/gait.js              bước chân hai khớp theo quãng đường
js/santa.js             ông già Noel, xe trượt tuyết và tuần lộc
js/sky.js               bầu trời và THE END theo đuôi xe Noel
js/audio.js             WebAudio + tiếng ho ho ho, chung nút tắt tiếng
js/terminal.js          cổng danh tính Trần Linh
js/assets.data.js       ảnh Trần Linh + Usagi + chibi được nhúng
js/kitty.js             100 frame animation cho sprite Usagi
js/mosaic.js            dựng chân dung bằng chuỗi “tranlinh”
assets/portrait.jpg     ảnh mới
assets/usagi-src.png    Usagi nền trong suốt bản nguồn
assets/usagi-128.png    sprite runtime
assets/chibi-sheet.png  6 tư thế chibi mới từ ảnh Trần Linh
assets/chibi-frames.png atlas dùng trong animation và ghép chữ
assets/audio/santa-ho-ho-ho.wav tiếng ông già Noel đã render sẵn
```

Các tệp của chương sinh nhật và backend điều ước chỉ còn trong lịch sử Git, không còn trong cây mã hiện tại.

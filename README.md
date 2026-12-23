# Bao Cát Xả Stress

Mở `index.html` bằng Chrome, Edge, Firefox hoặc Safari là chơi, không cần mạng, không cần cài gì. Cả game nằm trong đúng một file này.

## Phím mặc định

| Đòn | Tay trái | Tay phải |
|---|---|---|
| Đấm thẳng | `F` (Jab) | `J` (Cross) |
| Hook | `D` | `K` |
| Uppercut | `R` | `U` |
| Đấm bụng | `V` | `N` |

`Space`: bung hết sức, dùng được khi thanh nộ đầy, kết thúc bằng một finisher rồi K.O làm bao nổ tung và có bao mới thả xuống. Bấm `Space` lần nữa để bỏ qua cảnh diễn. Đổi phím ở nút Cài đặt góc trên bên phải.
Bấm chuột hoặc chạm thẳng vào bao thì đấm đúng chỗ đó. Trên điện thoại có sẵn nút cảm ứng.

## Finisher

Chọn trong Cài đặt, bấm **Xem thử** để xem ngay mà không cần đầy thanh nộ:

- **Punch Chí Mạng**: ánh mắt anime cắt ngang rồi nắm đấm lao vào màn hình. Đòn này có thêm tuỳ chọn chữ và câu nói 「お前はもう死んでいる」 (tắt thì nhanh hơn, hoặc đổi bằng file tiếng của bạn).
- **Kamehameha**: hai tay gom năng lượng bên hông rồi chưởng thẳng vào bao, có tiếng hô khớp với chữ.
- **Mưa Đấm**: hàng chục nắm đấm trút xuống, có đếm số cú.
- **Đấm thẳng**: không có cảnh diễn.
- **Ngẫu nhiên**: mỗi lần một trong ba đòn có cảnh diễn, không lặp đòn vừa ra.

Muốn thêm đòn mới: trong `index.html`, tìm mục `FINISHER`, viết thêm một khối `addFinisher({...})` theo mẫu và thêm ảnh vào `FIN_IMG`.

## Âm thanh
Trong Cài đặt có ba bộ âm thanh: kiểu Dragon Ball (mặc định), nặng và nổ lớn, hoặc nhẹ như bản đầu.

## Ảnh trên bao

Bấm **Tải ảnh lên**, kéo thả file vào trang, hoặc copy ảnh rồi `⌘V` / `Ctrl+V`. Ảnh lưu ngay trong trình duyệt, không gửi đi đâu.

## Chơi trên điện thoại

Mở https://saidan00.github.io/j-punching-bag/ là chơi. Muốn mất mạng vẫn chơi được thì mở một lần rồi chọn "Thêm vào màn hình chính" (nhờ `sw.js`).

## File

- `index.html`: toàn bộ game (WebGL2, âm thanh tổng hợp bằng Web Audio, không dùng thư viện)
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: chỉ dùng khi cài lên điện thoại

## Nguồn âm thanh

Bộ "Kiểu Dragon Ball" trộn từ ba tiếng đấm trên Pixabay, dùng theo [Pixabay Content License](https://pixabay.com/service/license-summary/): [Punch](https://pixabay.com/sound-effects/punch-416719/) của soraatwod, [Hard Punch SFX](https://pixabay.com/sound-effects/film-special-effects-hard-punch-sfx-515251/) của DRAGON-STUDIO, [Power Punch](https://pixabay.com/sound-effects/film-special-effects-power-punch-192118/) của Universfield. Tiếng đấm và tiếng nổ của hai bộ kia do game tự tổng hợp.

# [Nick | TOEIC 900](https://loewisky.github.io/NICK_THETOEIC-TRACKERS/)

Website cá nhân theo dõi và lập lịch ôn TOEIC. Giao diện dark mode, song ngữ, thiết kế responsive.

## 1. Cấu trúc repository

```text
docs/                   Bản GitHub Pages chạy ngay, lưu trong trình duyệt
  index.html
  style.css
  app.js
  .nojekyll
src/                    Mã nguồn chính bản website cloud trên ChatGPT Sites
  index.html
  style.css
  app.js
  worker.js              API đọc/ghi dữ liệu (phụ thuộc vào ChatGPT Sites)
drizzle/
  0000_initial.sql       Schema cơ sở dữ liệu D1
scripts/
  build.mjs              Build bản cloud
  build-pages.mjs        Build bản GitHub Pages từ mã nguồn chính
  test.mjs               Kiểm thử logic và D1 mô phỏng
  test-pages.mjs          Kiểm thử lưu/đọc bản GitHub Pages
.openai/
  hosting.json           Mẫu khai báo D1; đã bỏ project ID riêng
package.json
.gitignore
README.md
```

## 2. Cách đưa lên GitHub và chạy ngay

1. Giải nén ZIP. Tạo repository mới, ví dụ `nick-toeic-900`.
2. Upload **toàn bộ nội dung bên trong thư mục đã giải nén** (không upload riêng ZIP). Giữ nguyên thư mục `docs/`, `src/` và `scripts/`.
3. Commit lên nhánh `main`.
4. Trong repository, mở Settings → Pages.
5. Chọn Deploy from a branch, nhánh `main`, thư mục `/docs`, rồi Save nếu tài khoản/repository hỗ trợ GitHub Pages.
6. Mở URL Pages mà GitHub cung cấp sau khi deploy hoàn thành.

**Quan trọng:** GitHub Pages chỉ host nội dung tĩnh. Bản `docs/` dùng localStorage (lưu trên một trình duyệt), không có đăng nhập và không đồng bộ giữa nhiều thiết bị. Nếu công khai repository/trang Pages, cấu hình khởi tạo tên Nick, điểm hiện tại và mục tiêu sẽ nhìn thấy trong mã nguồn. Chỉ công khai khi bạn chấp nhận điều đó; ưu tiên repo riêng tư. Trang Pages có thể có quyền truy cập khác với repo. Không đưa dữ liệu học tập thực tế, khóa API hay bản sao JSON cá nhân vào repo.

### Upload bằng Git CLI (tùy chọn)

Trong thư mục giải nén, sau khi đã tạo repository trống:

```bash
git init
git add .
git commit -m "Initial TOEIC study planner"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/nick-toeic-900.git
git push -u origin main
```

Thay YOUR_USERNAME bằng tài khoản GitHub của bạn. Không đưa credential/token vào code.

## 3. Chạy local để xem thử

Bản Pages không cần cài thư viện JavaScript. Dùng Python 3:

```bash
python -m http.server 8000 --directory docs
```

Truy cập http://localhost:8000 (không mở trực tiếp bằng file:// để đảm bảo hành vi lưu trữ nhất quán).

Nếu thay đổi mã trong src/, dùng Node.js 20+:

```bash
npm run build:pages
npm test
```

Commit cả source và docs/ đã build lại trước khi đưa lên GitHub.

## 4. Bản cloud (mã nguồn gốc)

Bản website gốc được triển khai trên ChatGPT Sites với Cloudflare Worker và D1. `src/worker.js` lấy định danh người dùng từ header do ChatGPT Sites xác thực và chèn vào. Không deploy Worker này trực tiếp lên Internet/Cloudflare Workers/Vercel độc lập mà chưa thay cơ chế xác thực; header này có thể bị giả mạo ở môi trường ngoài Sites.

- `npm run build` tạo `dist/server/index.js` và migrations trong `dist/drizzle/`.
- `.openai/hosting.json` là cấu hình mẫu. Cần một Site hợp lệ và gắn project ID của Site đó để triển khai trên ChatGPT Sites; hoặc cần xây dựng xác thực và database bảo mật tương ứng nếu chọn nhà cung cấp khác (ví dụ Supabase Auth + RLS).
- Bản hiện tại không kèm D1 live, tài khoản, token, thông tin đăng nhập hay dữ liệu đã ghi nhận trên website. Nếu muốn chuyển dữ liệu, export JSON từ mục Settings của website gốc. JSON là bản sao lưu; phiên bản này chưa có UI import tự động.
- Không đưa file manifest có định danh dự án riêng, secret, API key hay file dữ liệu cá nhân lên repo công khai.

## 5. Tính năng hiện tại

- Dashboard, lịch học tới ngày thi, điều chỉnh kế hoạch, đánh dấu nhiệm vụ.
- Ghi kết quả thi thử Listening/Reading, phân tích accuracy theo Part.
- Mistake Log, từ vựng, lịch ôn lặp lại, Pomodoro, CSV/JSON export.
- Google Calendar: mở link mẫu sự kiện hoặc xuất .ics để nhập thủ công.
- Study Coach: gợi ý theo quy tắc, không dùng mô hình AI bên ngoài.
- Notifications: nhắc lịch trong khi tab mở khi được cấp quyền, không chạy nền.

**Điểm đầu vào**: Listening 391, Reading 380 (771 tổng), mục tiêu 900, thi 25/02/2027; 90 phút ngày thường / 120 phút cuối tuần. Lịch gốc 60 ngày từ 27/12/2026. Bạn có thể chỉnh trong Settings và tái tạo lịch trong Study Planner.

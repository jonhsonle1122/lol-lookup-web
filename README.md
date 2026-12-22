# RiftLookup — Web tra cứu Liên Minh Huyền Thoại (MVP)

Web tra cứu người chơi + tướng LoL, giao diện tối lấy cảm hứng từ các trang
thống kê (Blitz/OP.GG) nhưng **không dùng logo, tên hay tài sản của Blitz**.
Stack: Next.js 15 + TypeScript + Tailwind CSS 4, sẵn sàng deploy Vercel.

## Tính năng

| Trang | Nội dung | Nguồn dữ liệu |
|---|---|---|
| `/` | Hero + ô tra cứu Riot ID (Tên#Tag) + chọn server VN2/KR/EUW/NA, lưới tướng nổi bật, tier list **mẫu** (ghi rõ) | Data Dragon (tướng) |
| `/champions` | Toàn bộ tướng, tìm kiếm + lọc vai trò phía client | Data Dragon thật, fetch server + cache 24h |
| `/champion/[id]` | Ảnh splash, tiểu sử, kỹ năng (nội tại + Q/W/E/R), chỉ số; build/ngọc **mẫu theo vai trò** (ghi rõ) | Data Dragon thật |
| `/summoner` | Tra cứu người chơi: hồ sơ, rank đơn/đôi + linh hoạt, 10 trận gần nhất (KDA, CS, vàng, sát thương, trang bị) | Riot Games API qua `/api/summoner` |
| `/api/summoner?name=&tag=&region=` | API route phía server: account-v1 → summoner-v4 → league-v4 → match-v5 (tối đa 10 trận) | `RIOT_API_KEY` (env, không lộ client) |

**Không có `RIOT_API_KEY` thì `/summoner` chạy chế độ DEMO**: API trả dữ
liệu mẫu kèm `demo: true`, giao diện hiện banner DEMO + hướng dẫn gắn key.
Lỗi được xử lý rõ: thiếu Riot ID (400), không tìm thấy người chơi (404),
chạm giới hạn Riot API (429 kèm gợi ý chờ), key sai/hết hạn (401/403).

Tier list và build/ngọc hiện là **dữ liệu mẫu minh họa giao diện**, không
phải thống kê trận đấu thật. Muốn có số thật phải thu thập lượng lớn trận
qua Riot API rồi tự thống kê theo patch/bậc rank (cần production key +
máy/worker gom dữ liệu riêng, Vercel chỉ hiển thị).

## Chạy local

```bash
cd lol-lookup-web
npm install
cp .env.example .env.local   # rồi điền RIOT_API_KEY (bỏ trống = DEMO)
npm run dev                  # http://localhost:3000
npm run build                # kiểm tra build production
```

## Lấy Riot API key

1. Vào <https://developer.riotgames.com/> và đăng nhập bằng tài khoản Riot.
2. **Development key**: có ngay ở trang dashboard, dùng thử được luôn nhưng
   **hết hạn sau 24 giờ** (phải vào lấy lại mỗi ngày).
3. **Personal key**: đăng ký một "product" loại Personal trong Developer
   Portal. Key không hết hạn, giới hạn **20 request/giây, 100 request/2
   phút** cho mỗi region. **Personal key chỉ dùng riêng tư, KHÔNG được dùng
   cho sản phẩm công khai** (kể cả bản beta công khai) theo điều khoản Riot.
4. **Production key**: muốn mở web cho người dùng thật / bán source có kèm
   tính năng tra cứu, phải đăng ký product loại Production và chờ Riot
   duyệt (thường cần bản demo chạy được + mô tả sản phẩm). Giới hạn khởi
   điểm cao hơn nhiều: **500 request/10 giây, 30.000 request/10 phút** mỗi
   region.

Key là bí mật: chỉ đặt trong biến môi trường phía server, tuyệt đối không
đặt tiền tố `NEXT_PUBLIC_`, không commit vào Git.

## Deploy Vercel

1. Đẩy code lên GitHub, vào Vercel → **Add New Project** → import repo
   (framework tự nhận Next.js, không cần cấu hình build).
2. Trong **Settings → Environment Variables** thêm:
   - `RIOT_API_KEY` = khóa Riot của bạn (Production + Preview + Development).
   - Chưa có key thì bỏ qua — web vẫn chạy, phần tra cứu người chơi hiện DEMO.
3. Bấm **Deploy**. Sau này đổi key thì sửa env rồi **Redeploy** mới có hiệu lực.

Lưu ý gói Vercel Hobby: cron job chỉ chạy tối đa 1 lần/ngày, nên việc gom
dữ liệu trận đấu để làm tier list thật không nên đặt trên Vercel — dùng máy
riêng/worker + database (ví dụ Supabase) rồi để Vercel đọc kết quả.

## Cấu trúc thư mục

```
src/
  app/
    page.tsx                 # Trang chủ
    champions/page.tsx       # Danh sách tướng
    champion/[id]/page.tsx   # Chi tiết tướng
    summoner/page.tsx        # Tra cứu người chơi (client)
    api/summoner/route.ts    # API route gọi Riot (server-only)
    layout.tsx, globals.css
  components/
    Header.tsx, SearchForm.tsx, ChampionBrowser.tsx
  lib/
    ddragon.ts               # Data Dragon: fetch + cache + URL ảnh
    regions.ts               # VN2/KR/EUW/NA -> platform/routing
    sample-data.ts           # Tier list + build MẪU
    summoner-types.ts        # Kiểu dữ liệu dùng chung client/server
```

## Pháp lý

Dự án độc lập, không liên kết với Riot Games hay Blitz. League of Legends
và hình ảnh tướng là tài sản của Riot Games, Inc. Dữ liệu tướng từ Data
Dragon (CDN tĩnh chính thức của Riot, không cần key); dữ liệu người chơi
từ Riot Games API theo điều khoản của Riot Developer Portal.

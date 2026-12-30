# intangel
App chuẩn bị phỏng vấn: **Góc nhìn** (đọc), **Hồ sơ** (chuẩn bị), **View Board** (tra cứu khi phỏng vấn).

## Quay lại sau một thời gian? Làm 3 việc
1. Mở `docs/BACKLOG.md`: đang dở gì, việc nào ưu tiên.
2. Mở web và thử nhanh: tạo/sửa hồ sơ, View Board, đăng nhập, sync.
3. Giao việc cho AI agent bằng câu: "Đọc AGENTS.md, rồi giúp tôi ..."

## Tài liệu
| File | Khi nào đọc |
|---|---|
| `docs/PRODUCT.md` | Sản phẩm làm gì, hành vi đã chốt |
| `docs/TECHNICAL.md` | Code, dữ liệu, deploy, Firebase, xử lý sự cố |
| `docs/BACKLOG.md` | Việc còn mở (chỉ lưu trên máy, không push) |
| `AGENTS.md` | Luật cho AI agent (`CLAUDE.md` chỉ trỏ sang đây) |

## Chạy và deploy
- Chạy local: `python3 -m http.server 8000`, mở http://localhost:8000
- Deploy: push lên `main` (GitHub Pages).
- Sửa `firestore.rules` thì phải tự **Publish** trên Firebase Console.

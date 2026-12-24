// UI strings only, as key: [vi, en]. User content is never translated.
const UI = {
  read:['Góc nhìn','Insights'], profiles:['Hồ sơ','Profiles'], board:['View Board','View Board'],
  inspiration:['Cảm hứng','Inspiration'], anotherQuote:['Câu khác','Another Quote'], anotherArticle:['Đọc bài khác','Read Another Article'],
  profilesSub:['Tạo, tùy chỉnh và quản lý hồ sơ chuẩn bị phỏng vấn.','Create, customize, and manage interview preparation profiles.'],
  newProfile:['+ Hồ sơ mới','+ New Profile'], backProfiles:['← Hồ sơ','← Profiles'], backBoard:['Quay lại View Board','Back to View Board'],
  showBoard:['Đưa lên View Board','Show on View Board'], openOnBoard:['Mở trên View Board','Open on View Board'], removeBoard:['Gỡ khỏi View Board','Remove from View Board'],
  onBoard:['Đang trên View Board','On View Board'], notOnBoard:['Chưa trên View Board','Not on View Board'],
  profileTitle:['Tên hồ sơ','Profile Title'], roleCompany:['Vị trí & Công ty','Role & Company'], addQuestion:['+ Câu hỏi','+ Question'],
  boardSub:['Chọn hồ sơ để tra cứu khi phỏng vấn.','Select a profile for live interview reference.'], boardList:['← Danh sách View Board','← View Board List'],
  edit:['Sửa','Edit'], search:['Tìm câu hỏi, từ khóa...','Search questions, keywords...'],
  all:['Tất cả','All'], important:['★ Quan trọng','★ Important'], prepared:['✓ Đã chuẩn bị','✓ Prepared'],
  guidance:['Gợi ý từ template','Template Guidance'], quick:['Xem nhanh','Quick Glance'], full:['Câu trả lời đầy đủ','Full Answer'], close:['Đóng','Close'],
  createProfile:['Tạo hồ sơ','Create Profile'], role:['Vị trí *','Role *'], company:['Công ty *','Company *'], template:['Template','Template'],
  cancel:['Hủy','Cancel'], create:['Tạo','Create'], account:['Tài khoản','Account'], appearance:['Giao diện','Appearance'],
  localMode:['Bản MVP lưu cục bộ: hồ sơ và chỉnh sửa nằm trong trình duyệt này (localStorage).','Local MVP mode. Your profiles and edits stay in this browser (localStorage).'],
  questions:['câu hỏi','questions'], preparedCount:['đã chuẩn bị','prepared'], updated:['Cập nhật','Updated'],
  starred:['★ Đã ghim','★ Starred'], star:['Ghim','Star'], unstar:['Bỏ ghim','Unstar'], duplicate:['Nhân bản','Duplicate'], copy:['Bản sao','Copy'],
  del:['Xóa','Delete'], restore:['Khôi phục','Restore'], purge:['Xóa vĩnh viễn','Delete Permanently'], trash:['Thùng rác','Trash'],
  trashEmpty:['Thùng rác trống.','Trash is empty.'], noProfiles:['Chưa có hồ sơ nào.','No profiles yet.'],
  draft:['Bản nháp','Draft'], isPrepared:['Đã chuẩn bị','Prepared'], remove:['Gỡ','Remove'], question:['Câu hỏi','Question'],
  openBoard:['Mở bảng','Open Board'], boardEmpty:['View Board đang trống','Your View Board is empty'],
  boardEmptyHint:['Vào Hồ sơ và chọn “Đưa lên View Board”.','Go to Profiles and choose “Show on View Board”.'],
  noMatch:['Không có câu hỏi phù hợp.','No matching questions.'],
  saving:['Đang lưu…','Saving…'], saved:['Đã lưu','Saved'], saveError:['Không thể lưu','Unable to save'],
  cannotSave:['Không thể lưu thay đổi hiện tại. Vui lòng thử lại.','Unable to save current changes. Please try again.'],
  confirmRemoveQ:['Gỡ câu hỏi này? Nội dung đã nhập sẽ mất.','Remove this question? Your text will be lost.'],
  confirmPurge:['Xóa vĩnh viễn hồ sơ này?','Permanently delete this profile?']
};
const t = (key) => UI[key][state.lang === 'en' ? 1 : 0];

function applyStaticI18n() {
  document.documentElement.lang = state.lang;
  document.getElementById('langToggle').textContent = state.lang.toUpperCase();
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.getElementById('boardSearch').placeholder = t('search');
}

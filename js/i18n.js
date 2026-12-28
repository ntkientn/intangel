// UI strings only, as key: [vi, en]. User content is never translated.
const UI = {
  read:['Góc nhìn','Insights'], profiles:['Hồ sơ','Profiles'], board:['View Board','View Board'],
  inspiration:['Cảm hứng','Inspiration'], anotherQuote:['Câu khác','Another Quote'], anotherArticle:['Đọc bài khác','Read Another Article'],
  profilesSub:['Tạo, tùy chỉnh và quản lý hồ sơ chuẩn bị phỏng vấn.','Create, customize, and manage interview preparation profiles.'],
  newProfile:['Tạo hồ sơ','New profile'], backProfiles:['← Hồ sơ','← Profiles'], backBoard:['Quay lại View Board','Back to View Board'],
  showBoard:['Đưa lên View Board','Show on View Board'], openOnBoard:['Mở trên View Board','Open on View Board'], removeBoard:['Gỡ khỏi View Board','Remove from View Board'],
  onBoard:['Đang trên View Board','On View Board'], notOnBoard:['Chưa trên View Board','Not on View Board'],
  profileTitle:['Tên hồ sơ','Profile Title'], roleCompany:['Vị trí & Công ty','Role & Company'], addQuestion:['Thêm mục','Add item'],
  boardSub:['Chọn hồ sơ để tra cứu khi phỏng vấn.','Select a profile for live interview reference.'], boardList:['← Danh sách View Board','← View Board List'],
  edit:['Sửa','Edit'], search:['Tìm kiếm…','Search…'],
  all:['Tất cả','All'], important:['★ Quan trọng','★ Important'], prepared:['✓ Đã tùy chỉnh','✓ Customised'],
  guidance:['Gợi ý từ template','Template Guidance'], quick:['Xem nhanh','Quick Glance'], full:['Nội dung đầy đủ','Full Content'], close:['Đóng','Close'],
  createProfile:['Tạo hồ sơ','Create Profile'], role:['Vị trí *','Role *'], company:['Công ty *','Company *'], template:['Template','Template'],
  cancel:['Hủy','Cancel'], create:['Tạo','Create'], account:['Tài khoản','Account'], appearance:['Giao diện','Appearance'],
  localMode:['Bản MVP lưu cục bộ: hồ sơ và chỉnh sửa nằm trong trình duyệt này (localStorage).','Local MVP mode. Your profiles and edits stay in this browser (localStorage).'],
  questions:['mục','items'], preparedCount:['đã tùy chỉnh','customised'], updated:['Cập nhật','Updated'],
  suggestion:['gợi ý từ template','template suggestion'],
  pinned:['Đã ghim','Pinned'], pin:['Ghim','Pin'], unpin:['Bỏ ghim','Unpin'], groups:['Mục lục nhóm','Groups'], addTag:['+ tag rồi Enter','+ tag, then Enter'],
  groupCount:['nhóm','groups'],
  tapToView:['Bấm để xem','Tap to view'], preview:['Xem cấu trúc','Preview structure'],
  purgeWarn:['Không thể khôi phục sau khi xóa. Gõ XOA để xác nhận.','This cannot be undone. Type DELETE to confirm.'], purgeWord:['XOA','DELETE'],
  profileCount:['hồ sơ','profiles'], confirmUnboard:['Gỡ hồ sơ này khỏi bảng? Nội dung vẫn được giữ trong Hồ sơ.','Remove this profile from the board? Its content stays in Profiles.'],
  manageTags:['Quản lý tag','Manage tags'], rename:['Đổi tên','Rename'], filtering:['đang lọc','filtering'], clearFilter:['Bỏ lọc','Clear filter'],
  confirmTag:['Gỡ tag này khỏi {n} mục. Các mục không bị xóa.','Remove this tag from {n} items. The items are kept.'],
  confirmUntag:['Gỡ tag này khỏi mục?','Remove this tag from the item?'],
  manageShort:['⚙ Quản lý','⚙ Manage'],
  editStructure:['Sửa cấu trúc','Edit structure'], structureHint:['Đổi tên áp dụng cho ngôn ngữ đang chọn. Chỉ xóa được phase hoặc nhóm khi đã rỗng.','Renaming applies to the current language. A phase or group can be deleted only when empty.'],
  phase:['Phase','Phase'], group:['Nhóm','Group'], newPhase:['Phase mới','New phase'], newGroup:['Nhóm mới','New group'], moveTo:['Chuyển đến…','Move to…'], confirmNode:['Xóa mục cấu trúc đang rỗng này?','Delete this empty entry?'],
  backup:['Sao lưu & khôi phục','Backup & restore'], exportData:['Xuất dữ liệu','Export data'], importData:['Nhập dữ liệu','Import data'],
  password:['Mật khẩu (ít nhất 8 ký tự)','Password (at least 8 characters)'], passwordAgain:['Nhập lại mật khẩu','Repeat password'],
  exportWarn:['File được mã hóa. Quên mật khẩu thì không ai mở lại được.','The file is encrypted. A forgotten password cannot be recovered by anyone.'],
  download:['Tải file','Download'], openFile:['Mở file','Open file'], importNow:['Nhập','Import'],
  badFile:['Đây không phải file backup của intangel.','This is not an intangel backup file.'], openFailed:['Sai mật khẩu hoặc file bị hỏng.','Wrong password or damaged file.'],
  status_new:['Mới','New'], status_same:['Đã có, bỏ qua','Already exists, skipped'], status_copy:['Giữ cả hai','Kept as copy'],
  typeQuestion:['Câu hỏi','Question'], typeAction:['Hành động','Action'], typeSay:['Lời nói','Say'], typeGesture:['Cử chỉ','Gesture'], typeNote:['Ghi chú','Note'],
  starred:['★ Đã ghim','★ Starred'], star:['Ghim','Star'], unstar:['Bỏ ghim','Unstar'], duplicate:['Nhân bản','Duplicate'], copy:['Bản sao','Copy'],
  del:['Xóa','Delete'], restore:['Khôi phục','Restore'], purge:['Xóa vĩnh viễn','Delete Permanently'], trash:['Thùng rác','Trash'],
  trashEmpty:['Thùng rác trống.','Trash is empty.'], noProfiles:['Chưa có hồ sơ nào','No profiles yet'], noProfilesHint:['Tạo hồ sơ theo vị trí và công ty bạn sắp phỏng vấn. Đã có file sao lưu? Vào Tài khoản để nhập.','Create a profile for the role and company you are interviewing with. Have a backup file? Import it from Account.'],
  draft:['Bản nháp','Draft'], isPrepared:['Đã tùy chỉnh','Customised'], remove:['Gỡ','Remove'], question:['Tiêu đề','Title'],
  openBoard:['Mở bảng','Open Board'], boardEmpty:['View Board đang trống','Your View Board is empty'],
  boardEmptyHint:['Vào Hồ sơ và chọn “Đưa lên View Board”.','Go to Profiles and choose “Show on View Board”.'],
  noMatch:['Không có mục phù hợp.','No matching items.'],
  saving:['Đang lưu…','Saving…'], saved:['✓ Đã tự động lưu','✓ Saved automatically'], saveIdle:['☁\uFE0E Thay đổi sẽ được lưu tự động','☁\uFE0E Changes are saved automatically'], saveError:['Chưa lưu được thay đổi. Đừng đóng trang.','Changes are not saved. Keep this page open.'], retry:['Thử lại','Retry'], unsaved:['⚠\uFE0E Chưa lưu','⚠\uFE0E Not saved'],
  cannotSave:['Không thể lưu thay đổi hiện tại. Vui lòng thử lại.','Unable to save current changes. Please try again.'],
  confirmRemoveQ:['Gỡ mục này? Nội dung đã nhập sẽ mất.','Remove this item? Your text will be lost.'],
  confirmPurge:['Xóa vĩnh viễn hồ sơ này?','Permanently delete this profile?']
};
const t = (key) => UI[key][state.lang === 'en' ? 1 : 0];

function applyStaticI18n() {
  document.documentElement.lang = state.lang;
  document.getElementById('langToggle').innerHTML = ['vi', 'en'].map((l) => `<span class="${l === state.lang ? 'on' : ''}">${l.toUpperCase()}</span>`).join(' / ');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.getElementById('boardSearch').placeholder = t('search');
}

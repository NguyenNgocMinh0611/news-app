import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/Store';
import { logout } from '@/store/slice/AuthSlice';
import { setFontSize } from '@/store/slice/FontSizeSlice';
import { toggleDarkMode } from '@/store/slice/DarkModeSlice';
import { toArticleId } from '@/features/news/components/NewsCard';
import '@/styles/ProfilePage.scss';

const fontOptions = [
  { value: 'small', label: 'Nhỏ' },
  { value: 'medium', label: 'Vừa' },
  { value: 'large', label: 'To' },
] as const;

export function ProfilePage() {
  const dispatch = useDispatch();
  const email = useSelector((state: RootState) => state.auth.loggedInEmail);
  const bookmarks = useSelector((state: RootState) => state.bookmark.bookmarks);
  const history = useSelector((state: RootState) => state.readingHistory.history);
  const fontSize = useSelector((state: RootState) => state.fontSize.level);
  const darkMode = useSelector((state: RootState) => state.darkMode.enabled);

  const totalReads = history.reduce((sum, item) => sum + item.readCount, 0);
  const recentHistory = history.slice(0, 5);

  return (
    <div className="container profile-page">
      <div className="profile-page__header">
        <h1>Thông tin cá nhân</h1>
        <p>Quản lý tài khoản và theo dõi hoạt động đọc báo của bạn.</p>
      </div>

      {email ? (
        <>
          <div className="profile-page__card">
            <div className="profile-page__avatar">{email.charAt(0).toUpperCase()}</div>
            <div className="profile-page__info">
              <h2>Tài khoản</h2>
              <p>
                <span>Email</span>
                {email}
              </p>
            </div>
            <button className="profile-page__logout" onClick={() => dispatch(logout())}>
              Đăng xuất
            </button>
          </div>

          <div className="profile-page__stats">
            <div className="profile-page__stat">
              <b>{bookmarks.length}</b>
              <span>Bài viết đã lưu</span>
            </div>
            <div className="profile-page__stat">
              <b>{history.length}</b>
              <span>Bài viết đã đọc</span>
            </div>
            <div className="profile-page__stat">
              <b>{totalReads}</b>
              <span>Tổng lượt đọc</span>
            </div>
          </div>

          <div className="profile-page__grid">
            <div className="profile-page__panel">
              <h2>Hoạt động gần đây</h2>
              {recentHistory.length > 0 ? (
                <ul className="profile-page__recent">
                  {recentHistory.map((item) => (
                    <li key={item.id}>
                      <Link to={`/article/${toArticleId(item.link)}`}>{item.title}</Link>
                      <p>
                        {item.category && <span>{item.category} · </span>}
                        {new Date(item.readAt).toLocaleDateString('vi-VN')}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="profile-page__empty">
                  Bạn chưa đọc bài viết nào. Các bài viết đã xem sẽ xuất hiện ở đây.
                </p>
              )}
            </div>

            <div className="profile-page__panel">
              <h2>Lối tắt</h2>
              <div className="profile-page__links">
                <Link to="/bookmarks">
                  Bài viết đã lưu <span>{bookmarks.length}</span>
                </Link>
                <Link to="/history">
                  Lịch sử đọc <span>{history.length}</span>
                </Link>
                <Link to="/">
                  Trang chủ <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="profile-page__card profile-page__card--empty">
          <h2>Bạn chưa đăng nhập</h2>
          <p>Đăng nhập để xem thông tin tài khoản và thống kê hoạt động của bạn.</p>
          <p>
            Bạn vẫn có thể xem <Link to="/bookmarks">bài viết đã lưu</Link> và{' '}
            <Link to="/history">lịch sử đọc</Link>.
          </p>
          <Link to="/" className="profile-page__home-link">
            Về trang chủ
          </Link>
        </div>
      )}

      <div className="profile-page__panel profile-page__prefs">
        <h2>Tùy chọn hiển thị</h2>

        <div className="profile-page__pref">
          <div>
            <h3>Cỡ chữ</h3>
            <p>Điều chỉnh cỡ chữ cho toàn bộ trang.</p>
          </div>
          <div className="profile-page__font">
            {fontOptions.map((option) => (
              <button
                key={option.value}
                className={fontSize === option.value ? 'active' : ''}
                onClick={() => dispatch(setFontSize(option.value))}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="profile-page__pref">
          <div>
            <h3>Chế độ tối</h3>
            <p>Giao diện tối giúp đọc dễ chịu hơn vào buổi tối.</p>
          </div>
          <button
            className={`profile-page__switch ${darkMode ? 'on' : ''}`}
            onClick={() => dispatch(toggleDarkMode())}
          >
            <span className="profile-page__switch-track">
              <span className="profile-page__switch-thumb" />
            </span>
            {darkMode ? 'Đang bật' : 'Đang tắt'}
          </button>
        </div>
      </div>
    </div>
  );
}

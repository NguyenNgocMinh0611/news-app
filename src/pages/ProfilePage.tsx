import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/Store';
import { logout } from '@/store/slice/AuthSlice';
import { toArticleId } from '@/features/news/components/NewsCard';
import '@/styles/ProfilePage.scss';

const RECENT_LIMIT = 5;

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export function ProfilePage() {
  const dispatch = useDispatch();
  const loggedInEmail = useSelector((state: RootState) => state.auth.loggedInEmail);
  const bookmarks = useSelector((state: RootState) => state.bookmark.bookmarks);
  const history = useSelector((state: RootState) => state.readingHistory.history);
  const avatarInitial = loggedInEmail?.trim().charAt(0).toUpperCase() ?? '';
  const totalReads = history.reduce((sum, item) => sum + item.readCount, 0);
  const recentHistory = history.slice(0, RECENT_LIMIT);

  return (
    <main className="container profile-page">
      <header className="profile-page__header">
        <h1>Thông tin cá nhân</h1>
        <p className="profile-page__subtitle">
          Quản lý tài khoản và theo dõi hoạt động đọc báo của bạn.
        </p>
      </header>

      {loggedInEmail ? (
        <>
          <section className="profile-page__card" aria-label="Thông tin tài khoản">
            <div className="profile-page__avatar" aria-hidden="true">{avatarInitial}</div>
            <div className="profile-page__details">
              <h2>Tài khoản</h2>
              <dl>
                <div className="profile-page__detail">
                  <dt>Email</dt>
                  <dd>{loggedInEmail}</dd>
                </div>
              </dl>
            </div>
            <button
              type="button"
              className="profile-page__logout-btn"
              onClick={() => dispatch(logout())}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="m16 17 5-5-5-5M21 12H9" />
              </svg>
              Đăng xuất
            </button>
          </section>

          <section className="profile-page__stats" aria-label="Thống kê hoạt động">
            <div className="profile-page__stat">
              <span className="profile-page__stat-value">{bookmarks.length}</span>
              <span className="profile-page__stat-label">Bài viết đã lưu</span>
            </div>
            <div className="profile-page__stat">
              <span className="profile-page__stat-value">{history.length}</span>
              <span className="profile-page__stat-label">Bài viết đã đọc</span>
            </div>
            <div className="profile-page__stat">
              <span className="profile-page__stat-value">{totalReads}</span>
              <span className="profile-page__stat-label">Tổng lượt đọc</span>
            </div>
          </section>

          <div className="profile-page__grid">
            <section className="profile-page__panel" aria-labelledby="profile-recent-title">
              <h2 id="profile-recent-title">Hoạt động gần đây</h2>
              {recentHistory.length > 0 ? (
                <ul className="profile-page__recent">
                  {recentHistory.map((item) => (
                    <li key={item.id} className="profile-page__recent-item">
                      <Link to={`/article/${toArticleId(item.link)}`}>
                        {item.title}
                        {item.category && (
                          <span className="profile-page__recent-category">{item.category}</span>
                        )}
                      </Link>
                      <time dateTime={item.readAt}>
                        {dateFormatter.format(new Date(item.readAt))}
                      </time>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="profile-page__empty">
                  Bạn chưa đọc bài viết nào. Các bài viết đã xem sẽ xuất hiện ở đây.
                </p>
              )}
            </section>

            <section className="profile-page__panel" aria-labelledby="profile-shortcuts-title">
              <h2 id="profile-shortcuts-title">Lối tắt</h2>
              <ul className="profile-page__links">
                <li>
                  <Link to="/bookmarks" className="profile-page__shortcut">
                    Bài viết đã lưu
                    <span>{bookmarks.length}</span>
                  </Link>
                </li>
                <li>
                  <Link to="/history" className="profile-page__shortcut">
                    Lịch sử đọc
                    <span>{history.length}</span>
                  </Link>
                </li>
                <li>
                  <Link to="/" className="profile-page__shortcut">
                    Trang chủ
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        </>
      ) : (
        <section className="profile-page__card profile-page__card--empty">
          <h2>Bạn chưa đăng nhập</h2>
          <p>Đăng nhập để xem thông tin tài khoản và thống kê hoạt động của bạn.</p>
          <p>
            Bạn vẫn có thể xem <Link to="/bookmarks" className="profile-page__inline-link">bài viết đã lưu</Link>{' '}
            và <Link to="/history" className="profile-page__inline-link">lịch sử đọc</Link>.
          </p>
          <Link to="/" className="profile-page__link">Về trang chủ</Link>
        </section>
      )}
    </main>
  );
}

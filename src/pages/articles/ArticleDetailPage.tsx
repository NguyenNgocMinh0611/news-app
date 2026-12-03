import { useArticleDetail } from '@/hooks/useArticleDetail';
import { useRssArticles } from '@/hooks/useRssArticles';
import { getRssFeed } from '@/features/news/data/rssFeeds';
import { toArticleId } from '@/features/news/components/NewsCard';
import type { Article as DetailArticle, ArticleContentBlock } from '../../types/article';
import type { Article as RssArticle } from '@/features/news/types';
import ArticleCategoryNav from '@/features/articles/components/ArticleCategoryNav';
import ArticleHeader from '@/features/articles/components/ArticleHeader';
import ArticleImage from '@/features/articles/components/ArticleImage';
import ArticleContent from '@/features/articles/components/ArticleContent';
import ArticleSummary from '@/features/articles/components/ArticleSummary';
import TextToSpeech from '@/features/articles/components/TextToSpeech';
import RecommendedArticles from '@/features/articles/components/RecommendedArticles';
import type { RelatedArticle } from '@/features/articles/components/RelatedArticles';
import RelatedArticles from '@/features/articles/components/RelatedArticles';
import CommentForm from '@/features/articles/components/CommentForm';
import CategoryArticles, { type CategoryArticle } from '@/features/articles/components/CategoryArticles';
import '../../styles/article/article-detail.scss';
import type { FeaturedArticleData } from '@/types/featured-article';
import FeaturedArticles from '@/features/articles/components/feature/FeaturedArticles';
import type { FeaturedNewsData } from '@/types/featured-news';
import FeaturedNewsSection from '@/features/articles/components/feature/FeaturedNewsSection';
import DontMissArticles from '@/features/articles/components/DontMissArticles';
import PopularTopics from '@/features/articles/components/PopularTopics';
import { useEffect, useRef, useState } from 'react';
import { useReadingHistory } from '@/features/reading-history/hooks/useReadingHistory';
import { HighlightToolbar } from '@/features/highlights/components/HighlightToolbar';
import { HighlightsSidebar } from '@/features/highlights/components/HighlightsSidebar';
import { NoteModal } from '@/features/highlights/components/NoteModal';
import { useTextSelection } from '@/features/highlights/hooks/useTextSelection';
import { useHighlight } from '@/features/highlights/hooks/useHighlight';
import type { HighlightColor } from '@/features/highlights/types';
import { deleteNote, updateNote } from '@/store/slice/HighlightSlice';
import { useAppDispatch } from '@/store/hooks';

function toDetailArticle(rss: RssArticle): DetailArticle {
  const content: ArticleContentBlock[] = rss.content?.length
    ? rss.content
    : [{ type: 'paragraph', text: rss.description ?? '' }];

  return {
    id: 0,
    slug: rss.id,
    title: rss.title,
    description: rss.description ?? null,
    category: rss.category ?? 'THỜI SỰ',
    author: null,
    source: 'Báo Giáo dục và Thời đại',
    publishedAt: rss.pubDate ?? null,
    image: rss.image ?? null,
    imageAlt: rss.title,
    imageCaption: null,
    content,
    relatedSlugs: [],
    popular: false,
    originalUrl: rss.link,
  };
}

export default function ArticleDetailPage() {
  const { article: rssArticle, loading, error, retry } = useArticleDetail();
  const { addArticle } = useReadingHistory();
  const dispatch = useAppDispatch();
  const savedArticleLink = useRef<string | null>(null);
  const [selectedHighlightId, setSelectedHighlightId] = useState<string | null>(null);
  const [selectedHighlightText, setSelectedHighlightText] = useState('');
  
  const articleId = rssArticle ? toArticleId(rssArticle.link) : '';
  
  const {
    selectedRange,
    toolbarPosition,
    isToolbarVisible,
    clearCurrentSelection,
  } = useTextSelection();

  const { applyHighlightToSelection, highlights, removeHighlight } = useHighlight(articleId);
  const selectedHighlightRecord = highlights.find(
    (highlight) => highlight.id === selectedHighlightId,
  );
  const selectedHighlight = selectedHighlightRecord
    ? {
        ...selectedHighlightRecord,
        text: selectedHighlightRecord.text?.trim()
          ? selectedHighlightRecord.text
          : selectedHighlightText,
      }
    : undefined;

  const handleArticleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (!(event.target instanceof Element)) return;
    const highlightElement = event.target.closest<HTMLElement>(
      'mark[data-highlight-id]',
    );
    const highlightId = highlightElement?.dataset.highlightId;
    if (highlightId && highlights.some((highlight) => highlight.id === highlightId)) {
      setSelectedHighlightId(highlightId);
      setSelectedHighlightText(highlightElement.textContent?.trim() ?? '');
    }
  };

  const closeNoteModal = () => {
    setSelectedHighlightId(null);
    setSelectedHighlightText('');
  };

  const handleColorSelect = (color: HighlightColor) => {
    console.log('Color selected:', color, 'Range:', selectedRange);
    applyHighlightToSelection(color, selectedRange);
    clearCurrentSelection();
  };

  const {
    articles: rssArticles,
    loading: rssArticlesLoading,
    error: rssArticlesError,
    retry: retryRssArticles,
  } = useRssArticles('home.rss', '');

  useEffect(() => {
    if (rssArticle && !loading && !error && savedArticleLink.current !== rssArticle.link) {
      savedArticleLink.current = rssArticle.link;
      const articleId = toArticleId(rssArticle.link);
      addArticle({
        id: articleId,
        title: rssArticle.title,
        link: rssArticle.link,
        description: rssArticle.description,
        image: rssArticle.image,
        category: rssArticle.category,
        pubDate: rssArticle.pubDate,
      });
    }
  }, [rssArticle, loading, error, addArticle]);

  const categoryFeed = rssArticle
    ? getRssFeed(rssArticle.category ?? '')
    : null;
  const categoryFeedFile = categoryFeed?.file === 'home.rss'
    ? ''
    : categoryFeed?.file ?? '';
  const {
    articles: categoryFeedArticles,
    loading: categoryFeedLoading,
    error: categoryFeedError,
    retry: retryCategoryFeed,
  } = useRssArticles(categoryFeedFile, categoryFeed?.category ?? '');

  if (loading) {
    return (
      <main className="article-page">
        <div className="article-container">
          <p role="status">Đang tải bài viết…</p>
        </div>
      </main>
    );
  }

  if (error || !rssArticle) {
    return (
      <main className="article-page">
        <div className="article-container">
          <p role="alert">{error ?? 'Không tìm thấy bài viết.'}</p>
          <button type="button" onClick={retry}>Thử lại</button>
        </div>
      </main>
    );
  }

  const article = toDetailArticle(rssArticle);
  const relatedRssArticles = rssArticles.filter((rss) => rss.id !== rssArticle.id);
  const relatedArticles: RelatedArticle[] = relatedRssArticles
    .slice(0, 3)
    .map((rss) => ({
      id: rss.id,
      title: rss.title,
      link: `/article/${toArticleId(rss.link)}`,
    }));
  const recommendationFeedArticles = categoryFeedFile ? categoryFeedArticles : rssArticles;
  const recommendedArticles = recommendationFeedArticles
    .filter((rss): rss is RssArticle & { image: string } =>
      rss.id !== rssArticle.id
      && rss.link !== rssArticle.link
      && Boolean(rss.title.trim())
      && Boolean(rss.image?.trim()),
    )
    .slice(0, 3)
    .map((rss) => ({
      id: rss.id,
      title: rss.title,
      source: rss.category ?? 'Báo Giáo dục và Thời đại',
      image: rss.image,
      link: `/article/${toArticleId(rss.link)}`,
    }));
  const categoryArticles: CategoryArticle[] = (
    categoryFeedFile ? categoryFeedArticles : rssArticles
  )
    .filter((rss): rss is RssArticle & { image: string } =>
      rss.id !== rssArticle.id && Boolean(rss.image),
    )
    .map((rss) => ({
      id: rss.id,
      title: rss.title,
      image: rss.image,
      publishedAt: rss.pubDate ?? '',
      link: `/article/${toArticleId(rss.link)}`,
    }));
  const featuredArticle: FeaturedArticleData = {
    id: rssArticle.id,
    title: rssArticle.title,
    image: rssArticle.image,
    category: rssArticle.category ?? article.category,
    publishedAt: rssArticle.pubDate ?? '',
    description: rssArticle.description ?? '',
    link: `/article/${toArticleId(rssArticle.link)}`,
  };
  const articles: FeaturedArticleData[] = rssArticles
    .filter((rss) => rss.id !== rssArticle.id)
    .map((rss) => ({
      id: rss.id,
      title: rss.title,
      image: rss.image,
      category: rss.category ?? article.category,
      publishedAt: rss.pubDate ?? '',
      description: rss.description ?? '',
      link: `/article/${toArticleId(rss.link)}`,
    }));
  const featuredNews: FeaturedNewsData[] = rssArticles
    .flatMap((rss) => {
      if (rss.id === rssArticle.id || !rss.image) return [];
      return [{
        id: rss.id,
        title: rss.title,
        image: rss.image,
        category: rss.category ?? article.category,
        publishedAt: rss.pubDate ?? '',
        link: `/article/${toArticleId(rss.link)}`,
      }];
    });

  return (
    <main className="article-page">
      <div className="article-container">
        <div className="article-layout">
          <article className="article-main" onClick={handleArticleClick}>
            {isToolbarVisible && toolbarPosition && (
              <HighlightToolbar
                isVisible={isToolbarVisible}
                position={toolbarPosition}
                onColorSelect={handleColorSelect}
                onClose={clearCurrentSelection}
              />
            )}
            <ArticleCategoryNav category={article.category} />
            <ArticleHeader article={article} />
            {article.description?.trim() && (
              <p className="article-header__description">
                {article.description}
              </p>
            )}
            <ArticleSummary article={article} />
            {article.image && (
              <ArticleImage src={article.image} alt={article.imageAlt || article.title}
                caption={article.imageCaption}
                className="article-main-image" />
            )}
            <TextToSpeech title={article.title} content={article.content} />
            <ArticleContent content={article.content} />
            {rssArticle.contentError && (
              <p role="alert">{rssArticle.contentError}</p>
            )}
            {rssArticlesError && (
              <div role="alert">
                <p>{rssArticlesError}</p>
                <button type="button" onClick={retryRssArticles}>Thử lại</button>
              </div>
            )}
            {rssArticlesLoading && (
              <p role="status">Đang tải các tin RSS liên quan…</p>
            )}
            <RecommendedArticles articles={recommendedArticles} />
            <RelatedArticles articles={relatedArticles} />
            <CommentForm articleKey={rssArticle.id} />
            {categoryFeedError && (
              <div role="alert">
                <p>{categoryFeedError}</p>
                <button type="button" onClick={retryCategoryFeed}>Thử lại</button>
              </div>
            )}
            {categoryFeedLoading && categoryFeedFile && (
              <p role="status">Đang tải tin cùng chuyên mục…</p>
            )}
            <CategoryArticles articles={categoryArticles} />
            <FeaturedArticles featuredArticle={featuredArticle} articles={articles} />
            <FeaturedNewsSection articles={featuredNews} />
            <DontMissArticles
              articles={rssArticles.filter((rss) => rss.id !== rssArticle.id)}
            />
          </article>
          <aside className="article-sidebar" aria-label="Highlights và chủ đề nổi bật">
            <HighlightsSidebar
              highlights={highlights}
              onSelect={(highlight) => {
                setSelectedHighlightId(highlight.id);
                setSelectedHighlightText(highlight.text);
              }}
              onDelete={removeHighlight}
            />
            <PopularTopics />
          </aside>
        </div>
      </div>
      {selectedHighlight && (
        <NoteModal
          key={selectedHighlight.id}
          highlight={selectedHighlight}
          onSave={(note) => {
            dispatch(updateNote({ highlightId: selectedHighlight.id, note }));
            closeNoteModal();
          }}
          onDelete={() => {
            dispatch(deleteNote(selectedHighlight.id));
            closeNoteModal();
          }}
          onClose={closeNoteModal}
        />
      )}
    </main>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Layers, RotateCcw } from 'lucide-react';
import {
  COFFEE_PROFILES,
  PORTFOLIO_SLIDES,
  THEME_OPTIONS,
  ThemeId,
  WATCH_FINISHES,
} from './data/portfolio';
import { WatchPoseTarget, WatchVisualConfig } from './three/TourbillonScene';
import { TimepieceCanvas } from './components/TimepieceCanvas';
import { LuxuryShaderBackdrop } from './components/LuxuryShaderBackdrop';

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 90 : -90,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -90 : 90,
    opacity: 0,
    scale: 0.985,
  }),
};

export function App() {
  const [theme, setTheme] = useState<ThemeId>('obsidian');
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showIntro, setShowIntro] = useState(true);

  // Interactive per-slide states (purely visual showcase controls — no prices/forms)
  const [watchFinishId, setWatchFinishId] = useState(WATCH_FINISHES[0].id);
  const [watchExploded, setWatchExploded] = useState(false);
  const [watchViewBack, setWatchViewBack] = useState(false);
  const [watchResetCount, setWatchResetCount] = useState(0);

  const [villaView, setVillaView] = useState<'exterior' | 'interior'>('exterior');
  const [coffeeId, setCoffeeId] = useState(COFFEE_PROFILES[0].id);

  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const totalSlides = PORTFOLIO_SLIDES.length;

  useEffect(() => {
    const timer = window.setTimeout(() => setShowIntro(false), 950);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        theme === 'obsidian' ? '#0C0A09' : theme === 'amber' ? '#18110D' : '#FBF9F5'
      );
    }
  }, [theme]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const wrapped = ((nextIndex % totalSlides) + totalSlides) % totalSlides;
      if (wrapped === slideIdx) return;
      const forward =
        (nextIndex > slideIdx && !(slideIdx === 0 && nextIndex === totalSlides - 1)) ||
        (slideIdx === totalSlides - 1 && nextIndex === 0);
      setDirection(forward ? 1 : -1);
      setSlideIdx(wrapped);
    },
    [slideIdx, totalSlides]
  );

  const goPrev = useCallback(() => {
    setDirection(-1);
    setSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNext = useCallback(() => {
    setDirection(1);
    setSlideIdx((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  // Keyboard arrows flip slides cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  // Mouse wheel flips pages smoothly instead of vertical scrolling
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      if (now - wheelLockRef.current < 620) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 18) return;
      wheelLockRef.current = now;
      if (delta > 0) goNext();
      else goPrev();
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [goNext, goPrev]);

  const activeThemeMeta = useMemo(
    () => THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0],
    [theme]
  );

  const watchFinish = useMemo(
    () => WATCH_FINISHES.find((f) => f.id === watchFinishId) ?? WATCH_FINISHES[0],
    [watchFinishId]
  );

  const watchConfig: WatchVisualConfig = useMemo(
    () => ({
      alloyColor: watchFinish.alloyColor,
      alloyRoughness: watchFinish.alloyRoughness,
      alloyMetalness: watchFinish.alloyMetalness,
      dialColor: watchFinish.dialColor,
      dialAccent: watchFinish.dialAccent,
      strapColor: watchFinish.strapColor,
      strapStitch: watchFinish.strapStitch,
      strapRoughness: watchFinish.strapRoughness,
    }),
    [watchFinish]
  );

  const watchPose: WatchPoseTarget = useMemo(
    () => ({
      rotX: watchExploded ? 0.24 : 0.14,
      rotY: watchViewBack ? Math.PI - 0.28 : watchExploded ? -0.58 : -0.32,
      rotZ: watchExploded ? -0.05 : -0.04,
      posX: 0,
      posY: 0,
      camZ: watchExploded ? 7.9 : 5.85,
      explode: watchExploded ? 0.84 : 0,
    }),
    [watchExploded, watchViewBack]
  );

  const slide = PORTFOLIO_SLIDES[slideIdx];
  const activeCoffee = COFFEE_PROFILES.find((c) => c.id === coffeeId) ?? COFFEE_PROFILES[0];

  // Resolve exact photo & alt for active slide & sub-selection
  const activePhotoSrc =
    slide.id === 'villas'
      ? villaView === 'interior'
        ? slide.secondaryImage
        : slide.image
      : slide.id === 'coffee'
      ? activeCoffee.image
      : slide.image;

  const activePhotoAlt =
    slide.id === 'villas'
      ? villaView === 'interior'
        ? 'Интерьер минималистичной виллы из травертина с камином и панорамным видом на вечерний бассейн'
        : slide.imageAlt
      : slide.id === 'coffee'
      ? activeCoffee.imageAlt
      : slide.imageAlt;

  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.watch-3d-frame, .timepiece-canvas')) {
      touchStartRef.current = null;
      return;
    }
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    // Only flip pages on intentional horizontal swipe (never during vertical scroll or 3D watch drag)
    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  // Clicking left/right of the current thumb on the scroll track flips page
  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = (e.clientX - rect.left) / rect.width;
    const currentCenter = (slideIdx + 0.5) / totalSlides;
    if (clickRatio < currentCenter) goPrev();
    else goNext();
  };

  return (
    <div
      className="deck-shell"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Live custom GLSL Three.js liquid silk-gold atmospheric background */}
      <LuxuryShaderBackdrop theme={theme} slideIndex={slideIdx} />

      {/* Minimalist opening curtain (no tagline clutter) */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            className="intro-curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
            aria-hidden="true"
          >
            <motion.div
              className="intro-inner"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="intro-word">ATELIER</span>
              <motion.span
                className="intro-line"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================
          TOP BAR: Portfolio Mark + Slide Index Tabs + Theme Switcher
         ================================================================ */}
      <header className="deck-header">
        <div className="deck-wrap header-row">
          <div className="brand-block">
            <span className="brand-word">ATELIER</span>
            <span className="brand-caption">Портфолио премиальных сайтов</span>
          </div>

          <nav className="slide-tabs" aria-label="Разделы портфолио">
            {PORTFOLIO_SLIDES.map((item, idx) => {
              const active = idx === slideIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`slide-tab ${active ? 'is-active' : ''}`}
                  onClick={() => goToSlide(idx)}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="tab-num">{item.num}</span>
                  <span>{item.navLabel}</span>
                  {active && (
                    <motion.span
                      layoutId="active-tab-underline"
                      className="tab-underline"
                      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Theme Switcher: Dark Obsidian primary + Warm Amber & Light Silk additional */}
          <div className="theme-switcher" role="group" aria-label="Цветовая тема">
            {THEME_OPTIONS.map((opt) => {
              const active = opt.id === theme;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-pill ${active ? 'is-active' : ''}`}
                  onClick={() => setTheme(opt.id)}
                  aria-pressed={active}
                >
                  <span
                    className="theme-dot"
                    style={{ backgroundColor: opt.swatch }}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ================================================================
          LEFT / RIGHT VIEWPORT FLIP BUTTONS
         ================================================================ */}
      <button
        type="button"
        className="edge-flip edge-flip-left"
        onClick={goPrev}
        aria-label="Предыдущий кейс"
      >
        <ChevronLeft size={24} />
      </button>

      <button
        type="button"
        className="edge-flip edge-flip-right"
        onClick={goNext}
        aria-label="Следующий кейс"
      >
        <ChevronRight size={24} />
      </button>

      {/* ================================================================
          MAIN PAGINATED FULL-SCREEN SHOWCASE STAGE
         ================================================================ */}
      <main className="deck-stage">
        <div className="deck-wrap stage-inner">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.section
              key={slide.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
              className="slide-grid"
              aria-label={slide.title}
            >
              {/* LEFT EDITORIAL & INTERACTIVE CONTROLS COLUMN */}
              <div className="slide-copy">
                <div className="slide-kicker">
                  <span className="kicker-num">{slide.num}</span>
                  <span className="kicker-divider" aria-hidden="true" />
                  <span className="kicker-brand">{slide.brand}</span>
                </div>

                <h1 className="slide-title">{slide.title}</h1>
                <p className="slide-desc">{slide.description}</p>

                {/* SLIDE-SPECIFIC LIVE INTERACTIVE SHOWCASE CONTROLS */}
                {slide.id === 'watches' && (
                  <div className="showcase-controls">
                    <div className="swatch-group">
                      {WATCH_FINISHES.map((fin) => {
                        const active = fin.id === watchFinishId;
                        return (
                          <button
                            key={fin.id}
                            type="button"
                            className={`finish-pill ${active ? 'is-active' : ''}`}
                            onClick={() => setWatchFinishId(fin.id)}
                          >
                            <span
                              className="finish-dot"
                              style={{ backgroundColor: fin.swatch }}
                              aria-hidden="true"
                            />
                            <span>{fin.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="action-chips">
                      <button
                        type="button"
                        className={`chip-btn ${watchExploded ? 'is-active' : ''}`}
                        onClick={() => setWatchExploded((v) => !v)}
                      >
                        <Layers size={15} aria-hidden="true" />
                        <span>{watchExploded ? 'Собрать механизм' : 'Разобрать слои 3D'}</span>
                      </button>
                      <button
                        type="button"
                        className={`chip-btn ${watchViewBack ? 'is-active' : ''}`}
                        onClick={() => {
                          setWatchViewBack((v) => !v);
                          setWatchResetCount((c) => c + 1);
                        }}
                      >
                        <span>{watchViewBack ? 'Показать циферблат' : 'Задняя крышка'}</span>
                      </button>
                      <button
                        type="button"
                        className="chip-btn icon-chip"
                        onClick={() => setWatchResetCount((c) => c + 1)}
                        aria-label="Сбросить вращение"
                        title="Сбросить ракурс"
                      >
                        <RotateCcw size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {slide.id === 'villas' && (
                  <div className="showcase-controls">
                    <div className="action-chips">
                      <button
                        type="button"
                        className={`chip-btn ${villaView === 'exterior' ? 'is-active' : ''}`}
                        onClick={() => setVillaView('exterior')}
                      >
                        Экстерьер · Сумерки
                      </button>
                      <button
                        type="button"
                        className={`chip-btn ${villaView === 'interior' ? 'is-active' : ''}`}
                        onClick={() => setVillaView('interior')}
                      >
                        Интерьер · Травертин
                      </button>
                    </div>
                    <p className="subtle-caption">
                      {villaView === 'exterior'
                        ? 'Консольная архитектура из камня и бронзового стекла с отражением в тихом бассейне.'
                        : 'Гостиная из натурального травертина с линейным камином и панорамным остеклением в сад.'}
                    </p>
                  </div>
                )}

                {slide.id === 'coffee' && (
                  <div className="showcase-controls">
                    <div className="action-chips">
                      {COFFEE_PROFILES.map((lot) => {
                        const active = lot.id === coffeeId;
                        return (
                          <button
                            key={lot.id}
                            type="button"
                            className={`chip-btn ${active ? 'is-active' : ''}`}
                            onClick={() => setCoffeeId(lot.id)}
                          >
                            {lot.name}
                          </button>
                        );
                      })}
                    </div>
                    <div className="tasting-panel">
                      <p className="tasting-notes">{activeCoffee.notes}</p>
                      <div className="tasting-bars">
                        <div className="taste-row">
                          <span>Кислотность</span>
                          <div className="taste-track">
                            <motion.div
                              className="taste-fill"
                              animate={{ width: `${activeCoffee.acidity}%` }}
                              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </div>
                        </div>
                        <div className="taste-row">
                          <span>Сладость</span>
                          <div className="taste-track">
                            <motion.div
                              className="taste-fill"
                              animate={{ width: `${activeCoffee.sweetness}%` }}
                              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </div>
                        </div>
                        <div className="taste-row">
                          <span>Плотность</span>
                          <div className="taste-track">
                            <motion.div
                              className="taste-fill"
                              animate={{ width: `${activeCoffee.body}%` }}
                              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* CLEAN HIGHLIGHTS STRIP (only when defined) */}
                {slide.highlights.length > 0 && (
                  <dl className="slide-highlights">
                    {slide.highlights.map((h) => (
                      <div key={h.label}>
                        <dt>{h.label}</dt>
                        <dd>{h.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              {/* RIGHT VISUAL / 3D HERO STAGE */}
              <div className="slide-visual">
                {slide.id === 'watches' ? (
                  <div
                    className="watch-3d-frame"
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                  >
                    <div className="watch-halo" aria-hidden="true" />
                    <div className="watch-ring" aria-hidden="true" />
                    <TimepieceCanvas
                      config={watchConfig}
                      pose={watchPose}
                      darkMode={activeThemeMeta.isDark}
                      allowDrag
                      resetSignal={watchResetCount}
                      className="watch-canvas"
                    />
                    <span className="drag-hint">Вращайте часы · Покрутите заводную головку для смены времени</span>
                  </div>
                ) : (
                  <div className="photo-showcase-frame">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activePhotoSrc}
                        src={activePhotoSrc}
                        alt={activePhotoAlt}
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.99 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </AnimatePresence>
                    <div className="frame-sheen" aria-hidden="true" />
                    <div className="frame-corner tl" aria-hidden="true" />
                    <div className="frame-corner br" aria-hidden="true" />
                  </div>
                )}
              </div>
            </motion.section>
          </AnimatePresence>
        </div>
      </main>

      {/* ================================================================
          BOTTOM LUXURY PAGER BAR
         ================================================================ */}
      <footer className="deck-pager">
        <div className="deck-wrap pager-row">
          <button
            type="button"
            className="pager-side pager-left"
            onClick={goPrev}
            aria-label="Листать назад"
          >
            <ChevronLeft size={18} aria-hidden="true" />
            <span>Назад</span>
            <span className="pager-target">
              {PORTFOLIO_SLIDES[(slideIdx - 1 + totalSlides) % totalSlides].navLabel}
            </span>
          </button>

          <div
            className="pager-scroll-bar"
            onClick={handleTrackClick}
            role="button"
            tabIndex={0}
            aria-label="Полоса переключения страниц: нажмите левее или правее, чтобы листать"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') goPrev();
              if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') goNext();
            }}
          >
            <div className="pager-track">
              <motion.div
                className="pager-thumb"
                animate={{
                  width: `${100 / totalSlides}%`,
                  x: `${slideIdx * 100}%`,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              />
            </div>
            <div className="pager-counter">
              <span className="counter-now">{slide.num}</span>
              <span className="counter-sep">/</span>
              <span className="counter-total">0{totalSlides}</span>
            </div>
          </div>

          <button
            type="button"
            className="pager-side pager-right"
            onClick={goNext}
            aria-label="Листать вперёд"
          >
            <span className="pager-target">
              {PORTFOLIO_SLIDES[(slideIdx + 1) % totalSlides].navLabel}
            </span>
            <span>Далее</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;

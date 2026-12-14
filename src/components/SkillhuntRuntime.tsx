'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Exact behavioural reproduction of skillhunt-master/js/main.js:
 * - #ftco-loader fullscreen circular SVG preloader fade-out (opacity 0.4s ease-out)
 * - scrollWindow() sticky navbar state machine (scrolled @ 150px, awake @ 350px, sleep < 350px)
 * - contentWayPoint() staggered .ftco-animate reveal (95% viewport offset, 100ms batch, 50ms stagger)
 * - counter() comma-separated number count-up animation for .number[data-number]
 * - stellar-style subtle background parallax for [data-stellar-background-ratio]
 */
export function SkillhuntRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    // 1. Preloader hide
    const loader = document.getElementById('ftco-loader');
    const loaderTimer = window.setTimeout(() => {
      if (loader) loader.classList.remove('show');
    }, 120);

    // 2. Sticky Navbar scroll state machine (exact thresholds: 150px and 350px)
    const handleScroll = () => {
      const st = window.scrollY || window.pageYOffset;
      const navbar = document.querySelector('.ftco_navbar');
      if (navbar) {
        if (st > 150) {
          if (!navbar.classList.contains('scrolled')) navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled', 'sleep', 'awake');
        }
        if (st > 350) {
          if (!navbar.classList.contains('awake')) navbar.classList.add('awake');
          navbar.classList.remove('sleep');
        } else if (st > 150) {
          if (navbar.classList.contains('awake')) {
            navbar.classList.remove('awake');
            navbar.classList.add('sleep');
          }
        }
      }

      // Subtle parallax matching data-stellar-background-ratio="0.5"
      const parallaxEls = document.querySelectorAll<HTMLElement>('[data-stellar-background-ratio]');
      parallaxEls.forEach((el) => {
        const ratio = parseFloat(el.dataset.stellarBackgroundRatio || '0.5');
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          el.style.backgroundPosition = `50% ${Math.round(rect.top * (1 - ratio) * 0.4)}px`;
        }
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // 3. Staggered .ftco-animate reveal (reproducing Waypoints 95% + 100ms batch + k*50ms stagger)
    const animateEls = Array.from(document.querySelectorAll<HTMLElement>('.ftco-animate'));
    let pendingBatch: HTMLElement[] = [];
    let batchTimer: number | null = null;

    const flushBatch = () => {
      const items = [...pendingBatch];
      pendingBatch = [];
      batchTimer = null;
      items.forEach((el, k) => {
        window.setTimeout(() => {
          const effect = el.dataset.animateEffect;
          if (effect === 'fadeIn') el.classList.add('fadeIn', 'ftco-animated');
          else if (effect === 'fadeInLeft') el.classList.add('fadeInLeft', 'ftco-animated');
          else if (effect === 'fadeInRight') el.classList.add('fadeInRight', 'ftco-animated');
          else el.classList.add('fadeInUp', 'ftco-animated');
          el.classList.remove('item-animate');
        }, k * 50);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting && !el.classList.contains('ftco-animated')) {
            el.classList.add('item-animate');
            pendingBatch.push(el);
            observer.unobserve(el);
          }
        });
        if (pendingBatch.length > 0 && batchTimer === null) {
          batchTimer = window.setTimeout(flushBatch, 100);
        }
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.01 }
    );

    animateEls.forEach((el) => {
      if (!el.classList.contains('ftco-animated')) {
        observer.observe(el);
      }
    });

    // Safety fallback so no element stays hidden if browser lacks observer triggers
    const safetyTimer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.ftco-animate:not(.ftco-animated)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add('fadeInUp', 'ftco-animated');
        }
      });
    }, 650);

    // 4. Number count-up animation for .number[data-number]
    const counterEls = Array.from(document.querySelectorAll<HTMLElement>('.number[data-number]'));
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting && !el.dataset.counted) {
            el.dataset.counted = '1';
            const target = parseInt(el.dataset.number || '0', 10);
            const duration = 1600;
            const start = performance.now();
            const step = (now: number) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              el.textContent = Math.round(target * eased).toLocaleString('en-US');
              if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            counterObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.1 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));

    return () => {
      window.clearTimeout(loaderTimer);
      window.clearTimeout(safetyTimer);
      if (batchTimer) window.clearTimeout(batchTimer);
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
      counterObserver.disconnect();
    };
  }, [pathname]);

  return null;
}

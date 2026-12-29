'use client';

import { useEffect } from 'react';

export function MotionController() {
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealElement = (element: HTMLElement) => {
      element.dataset.revealed = 'true';
    };

    if (media.matches || !('IntersectionObserver' in window)) {
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(revealElement);
    }

    let observer: IntersectionObserver | null = null;

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              revealElement(entry.target as HTMLElement);
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
      );
    }

    const register = (element: HTMLElement) => {
      if (element.dataset.revealed === 'true') {
        return;
      }

      if (media.matches || !observer) {
        revealElement(element);
        return;
      }

      observer.observe(element);
    };

    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(register);

    const mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof HTMLElement)) {
            continue;
          }

          if (node.matches('[data-reveal]')) {
            register(node);
          }

          node.querySelectorAll<HTMLElement>('[data-reveal]').forEach(register);
        }
      }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    function handleMotionPreference() {
      if (!media.matches) {
        return;
      }

      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
        revealElement(element);
        observer?.unobserve(element);
      });
    }

    media.addEventListener('change', handleMotionPreference);

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
      media.removeEventListener('change', handleMotionPreference);
    };
  }, []);

  return null;
}

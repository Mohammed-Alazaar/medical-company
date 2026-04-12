'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Lang, Slide } from '@/lib/types';
import styles from './HomeHero.module.css';

interface Props {
  slides: Slide[];
  lang: Lang;
}

export default function HomeHero({ slides, lang }: Props) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <section className={styles.heroFallback}>
        <div className={styles.heroContent}>
          <h1>Professional Surgical Instruments</h1>
          <p>B2B supplier of precision surgical instruments for healthcare distributors and institutions worldwide.</p>
        </div>
      </section>
    );
  }

  const slide = slides[current];

  return (
    <section className={styles.hero} aria-label="Homepage slideshow">
      {slides.map((s, i) => (
        <div
          key={s._id}
          className={`${styles.slide} ${i === current ? styles.active : ''}`}
          aria-hidden={i !== current}
        >
          {s.image && (
            <Image
              src={s.image}
              alt={s.title || '[YOUR BRAND NAME]'}
              fill
              priority={i === 0}
              className={styles.slideImg}
              sizes="100vw"
            />
          )}
          <div className={styles.slideOverlay} />
        </div>
      ))}

      <div className={styles.heroContent}>
        <h1 className={styles.slideTitle}>{slide.title}</h1>
        {slide.desc && <p className={styles.slideDesc}>{slide.desc}</p>}
        {slide.buttonLabel && slide.buttonLink && (
          <Link href={slide.buttonLink} className={styles.cta}>
            {slide.buttonLabel}
          </Link>
        )}
      </div>

      {/* Dots */}
      {slides.length > 1 && (
        <div className={styles.dots} role="tablist" aria-label="Slideshow navigation">
          {slides.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === current}
              aria-label={`Slide ${i + 1}`}
              className={`${styles.dot} ${i === current ? styles.dotActive : ''}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
      )}

      {/* Prev / Next */}
      {slides.length > 1 && (
        <>
          <button
            className={`${styles.navBtn} ${styles.prev}`}
            onClick={() => setCurrent((c) => (c - 1 + slides.length) % slides.length)}
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            className={`${styles.navBtn} ${styles.next}`}
            onClick={() => setCurrent((c) => (c + 1) % slides.length)}
            aria-label="Next slide"
          >
            ›
          </button>
        </>
      )}
    </section>
  );
}

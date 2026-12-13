"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";

export interface CarouselItem {
  /** Stable, so a card keeps its place and state while others change. */
  id: string;
  node: ReactNode;
}

export interface CardCarouselProps {
  /** What the carousel is, for assistive technology: "Waiting on you". */
  label: string;
  items: readonly CarouselItem[];
  className?: string;
}

/** Read out and shown between the buttons: "2 of 3". */
const position = (current: number, total: number) => `${current} of ${total}`;

/**
 * A row of cards she swipes or steps through, one after another, with the
 * next card peeking in so it is clear there is more. Built on native
 * scrolling and scroll snapping, so touch, trackpad and the keyboard all
 * work without any script. Previous and Next are there for anyone who
 * cannot swipe, and they are the keyboard route along the track.
 *
 * With one card there is nothing to step through, so the controls are left
 * out and the card takes the full width. The same goes when every card is
 * already in view.
 */
export function CardCarousel({ label, items, className }: CardCarouselProps) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const total = items.length;
  const firstId = items[0]?.id;

  // A new card in front, such as the one she has just answered, is where the
  // track goes back to, so she sees what changed.
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
  }, [firstId]);

  // Every card already in view: there is nothing to step through, so the controls are left out.
  const [allInView, setAllInView] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setAllInView(el.scrollWidth <= el.clientWidth + 1);
    measure();
    // The row and every card in it: a card can change width while the row
    // keeps its own.
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const slide of Array.from(el.children)) observer.observe(slide);
    return () => observer.disconnect();
  }, [total]);

  // Reaching either end with an arrow turns that arrow off, so focus moves to the other rather
  // than being lost. The move lands once the scroll settles, so the check waits for it.
  const previousButton = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const refocus = useRef<"previous" | "next" | null>(null);
  useEffect(() => {
    if (!refocus.current) return;
    if (refocus.current === "previous" && current === total - 1) previousButton.current?.focus();
    else if (refocus.current === "next" && current === 0) nextButton.current?.focus();
    else return;
    refocus.current = null;
  }, [current, total]);

  if (total === 0) return null;

  /** The card whose left edge is nearest the track's. */
  function settle() {
    const el = track.current;
    if (!el) return;
    const slides = Array.from(el.children) as HTMLElement[];
    const nearest = slides.reduce(
      (best, slide, i) => (Math.abs(slide.offsetLeft - el.offsetLeft - el.scrollLeft) < Math.abs(slides[best].offsetLeft - el.offsetLeft - el.scrollLeft) ? i : best),
      0
    );
    setCurrent(nearest);
  }

  function step(to: number) {
    if (to === total - 1) refocus.current = "previous";
    else if (to === 0) refocus.current = "next";
    else refocus.current = null;
    const el = track.current;
    const slide = el?.children[to] as HTMLElement | undefined;
    if (!el || !slide) return;
    el.scrollTo({ left: slide.offsetLeft - el.offsetLeft });
  }

  return (
    <section className={["card-carousel", className].filter(Boolean).join(" ")} aria-roledescription="carousel" aria-label={label}>
      <ul className="card-carousel__track" ref={track} onScroll={settle}>
        {items.map((item, i) => (
          <li key={item.id} className="card-carousel__slide" aria-roledescription="slide" aria-label={position(i + 1, total)}>
            {item.node}
          </li>
        ))}
      </ul>
      {total < 2 || allInView ? null : (
        <div className="card-carousel__controls">
          <Button variant="secondary" size="sm" ref={previousButton} aria-label="Previous" disabled={current === 0} onClick={() => step(current - 1)}>
            <Icon name="chevron" size={16} className="card-carousel__back" />
          </Button>
          <span className="card-carousel__position" aria-live="polite">
            <span className="card-carousel__dots" aria-hidden="true">
              {items.map((item, i) => (
                <i key={item.id} className={i === current ? "is-now" : undefined} />
              ))}
            </span>
            <span className="card-carousel__count">{position(current + 1, total)}</span>
          </span>
          <Button variant="secondary" size="sm" ref={nextButton} aria-label="Next" disabled={current === total - 1} onClick={() => step(current + 1)}>
            <Icon name="chevron" size={16} />
          </Button>
        </div>
      )}
    </section>
  );
}

export default CardCarousel;

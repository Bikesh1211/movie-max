"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

/** Past this many pixels a pointer gesture is a drag, not a click. */
const DRAG_THRESHOLD = 6;

/** Slack at either end before an edge counts as reached. */
const EDGE_SLOP = 8;

export interface RailScrollProps {
  ref: React.RefObject<HTMLDivElement | null>;
  onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onClickCapture: (event: ReactMouseEvent<HTMLDivElement>) => void;
}

export interface RailScroll {
  /** Spread onto the scrolling element. */
  railProps: RailScrollProps;
  page: (direction: -1 | 1) => void;
  atStart: boolean;
  atEnd: boolean;
}

/**
 * Horizontal-rail scrolling with the mechanics of a streaming row.
 *
 * Paging moves by whole cards rather than a fraction of the viewport, so
 * a title is never left half-cut at the edge. Mouse users can also drag
 * the row directly; touch and trackpad keep the browser's own momentum
 * and rubber-banding, which no JS re-implementation matches.
 *
 * A vertical wheel is deliberately *not* hijacked into horizontal
 * scroll: that steals page scrolling from anyone whose pointer happens
 * to cross a row. Horizontal wheel/trackpad gestures work natively, and
 * Shift+wheel is mapped for mice that have no horizontal axis.
 */
export function useRailScroll(): RailScroll {
  const ref = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const drag = useRef({ active: false, moved: false, originX: 0, originScroll: 0 });

  const syncEdges = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setAtStart(el.scrollLeft <= EDGE_SLOP);
    setAtEnd(el.scrollLeft >= max - EDGE_SLOP);
  }, []);

  // ResizeObserver fires once on observe, which seeds the edge state
  // without a synchronous setState inside the effect body.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", syncEdges, { passive: true });
    const observer = new ResizeObserver(syncEdges);
    observer.observe(el);
    const child = el.firstElementChild;
    if (child) observer.observe(child);
    return () => {
      el.removeEventListener("scroll", syncEdges);
      observer.disconnect();
    };
  }, [syncEdges]);

  /** One page is every card currently visible in full. */
  const pageDistance = useCallback((el: HTMLDivElement) => {
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) return el.clientWidth;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const stride = card.offsetWidth + gap;
    if (stride <= 0) return el.clientWidth;
    return Math.max(1, Math.floor(el.clientWidth / stride)) * stride;
  }, []);

  const page = useCallback(
    (direction: -1 | 1) => {
      const el = ref.current;
      if (!el) return;
      el.scrollBy({ left: direction * pageDistance(el), behavior: "smooth" });
    },
    [pageDistance],
  );

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      // Only the rail itself pages; arrows inside a focused card belong
      // to that card.
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      page(event.key === "ArrowRight" ? 1 : -1);
    },
    [page],
  );

  // Shift+wheel on a mouse with no horizontal axis pages the row.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.shiftKey || event.deltaY === 0) return;
      event.preventDefault();
      el.scrollBy({ left: event.deltaY, behavior: "auto" });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const endDrag = useCallback((el: HTMLDivElement) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    el.style.removeProperty("scroll-snap-type");
    el.style.removeProperty("cursor");
    el.style.removeProperty("user-select");
  }, []);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    // Touch and pen already scroll natively, with momentum we can't beat.
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const el = event.currentTarget;
    drag.current = {
      active: true,
      moved: false,
      originX: event.clientX,
      originScroll: el.scrollLeft,
    };
  }, []);

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    const el = event.currentTarget;
    const dx = event.clientX - drag.current.originX;

    if (!drag.current.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      drag.current.moved = true;
      el.setPointerCapture(event.pointerId);
      // Snap points fight a drag; text selection turns it into a smear.
      el.style.scrollSnapType = "none";
      el.style.cursor = "grabbing";
      el.style.userSelect = "none";
    }

    el.scrollLeft = drag.current.originScroll - dx;
  }, []);

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      endDrag(event.currentTarget);
    },
    [endDrag],
  );

  /** A drag that ends over a card must not also open that card. */
  const onClickCapture = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    if (!drag.current.moved) return;
    drag.current.moved = false;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  return {
    railProps: {
      ref,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onClickCapture,
    },
    page,
    atStart,
    atEnd,
  };
}

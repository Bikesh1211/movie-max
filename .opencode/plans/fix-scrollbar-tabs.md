# Fix: Scrollbar appearing + tabs disappearing in reels

## Problem

Two bugs in `components/feed/ReelsFeedTab.tsx`:

1. **Scrollbar appears** when scrolling through reels
2. **Top feed tabs (Reels|Reviews|Upcoming) disappear** after scrolling

## Root cause

The wheel event listener is re-created on every `currentIndex` change (depends on `[currentIndex, goTo]`). Between teardown and re-attachment, wheel events slip through without `preventDefault()`, causing the page/`AppShell.Main` to scroll. This:

- Makes `overflow: hidden` on the reel container irrelevant (parent scrolls, not the container)
- Pushes the `position: absolute` tabs out of view (they scroll with `AppShell.Main`)

## Changes

### File: `components/feed/ReelsFeedTab.tsx`

#### Change 1 — Stable wheel listener (no re-attach on navigation)

**Replace** the wheel `useEffect` (around line 294):

```tsx
// BEFORE — listener re-created on every navigation
useEffect(() => {
  const handler = (e: WheelEvent) => {
    if (Math.abs(e.deltaY) > 30) {
      e.preventDefault();
      if (e.deltaY > 0) goTo(currentIndex + 1);
      else goTo(currentIndex - 1);
    }
  };
  window.addEventListener("wheel", handler, { passive: false });
  return () => window.removeEventListener("wheel", handler);
}, [currentIndex, goTo]);
```

**With**:

```tsx
// AFTER — listener attached once, reads latest index from ref
useEffect(() => {
  const handler = (e: WheelEvent) => {
    if (Math.abs(e.deltaY) > 30) {
      e.preventDefault();
      if (e.deltaY > 0) goTo(currentIndexRef.current + 1);
      else goTo(currentIndexRef.current - 1);
    }
  };
  window.addEventListener("wheel", handler, { passive: false });
  return () => window.removeEventListener("wheel", handler);
}, [goTo]);
```

#### Change 2 — Add `currentIndexRef` near other refs

After the `seedRef` line, add:

```tsx
const currentIndexRef = useRef(currentIndex);
currentIndexRef.current = currentIndex;
```

#### Change 3 — Add `height: ch` to outer container

Around line 502, add `height: ch` to the outer reel container Box style:

```tsx
<Box
  ref={reelsContainerRef}
  style={{
    height: ch,                   // ← ADD THIS
    width: "100%",
    overflow: "hidden",
    position: "relative",
    background: "#000",
    userSelect: "none",
  }}
```

## Verification

1. `pnpm run build` — must pass with zero errors
2. Open home page → scroll through reels → no scrollbar should appear
3. Tabs (Reels|Reviews|Upcoming) should stay visible at top
4. Test on both desktop and mobile viewports

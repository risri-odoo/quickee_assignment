# Key decisions

Why the Kickback code is built the way it is. Each entry is a choice that
could reasonably have gone another way, with the reason it went this way.

## Data and money

1. **The bag stores only product id, size, colour and quantity, never prices.** Prices are always read from the catalogue, so an old price saved in localStorage can never come back.
2. **All money maths is in one function, `computeTotals()`** in `src/store/bagStore.ts`. It's plain code with no React, so it's easy to test. Components get totals through `useBagTotals()`, which uses `useMemo`. A selector that built a new object every time would make Zustand re-render forever.
3. **Discount % is calculated from price and MRP** by `discountPercent()` in `src/data/products.ts`, so the two numbers can't disagree.
4. **`computeTotals()` also returns per-line totals, the amount needed for free delivery, and total savings.** The pages only display numbers; none of them multiply anything.
5. **Free delivery is judged before the coupon.** Applying a coupon can never suddenly add a ₹49 fee.
6. **Products load through a fake API call** (`src/lib/fakeApi.ts`) with a short delay, so the page has a real loading state. Loading is `products === null` rather than a separate flag that could get out of step.

## Coupons

7. **All coupon rules are in one pure function, `evaluateCoupon(coupon, subtotal, now)`.** It returns either `{ ok, discount }` or `{ ok: false, reason }`. The discount is capped by `maxDiscount` and by the subtotal, so payable can never go negative. `now` is passed in, so it can be tested with any date.
8. **Only the coupon code is stored in the bag.** `computeTotals()` looks the code up and runs it through `evaluateCoupon`, so a changed rule never leaves an old discount in localStorage.
9. **One guard drops coupons that stop qualifying: `useCouponGuard()`**, mounted once in Layout. It covers every cause: lower quantity, a removed line, expiry, or an old coupon loaded from localStorage. The store itself has no coupon logic.
10. **Expiry dates are read as local time.** A bare `2026-12-12` would be read as midnight UTC, which is 5:30 am in India.

## Checkout and payment

11. **Card details live only in the Checkout page's own state.** They're never put in a store or localStorage and disappear when the page closes. The order keeps only a label like "Visa •••• 4242", and only the payment method *type* is remembered.
12. **Validation rules are plain functions** in `src/lib/validation.ts`, and payment rules are in `src/lib/payment.ts`. The fields and the Pay button use the same functions, so they can't disagree about what's valid.
13. **Errors show when you leave a field, then update live,** so they disappear as soon as the value is fixed (the small `useTouched` hook).
14. **The double-tap guard is a ref, not state.** A ref changes immediately; a state update only shows on the next render, so two fast taps could both get through. A disabled `<fieldset>` also locks every input at once while processing.
15. **The order is saved before anything is cleared,** and saved to localStorage so Success survives a refresh. The app navigates to Success first and then clears the bag, so Checkout never re-renders with an empty bag and redirects to Bag on the way out.
16. **Pay stays disabled until everything is valid, with a hint explaining why** ("Complete your card details"). A disabled button with no explanation leaves people stuck.
17. **If COD was remembered but this order is ₹5,000 or more, UPI is used instead.** This is worked out on each render rather than stored, so it can't go stale.
18. **Delivery dates skip Sundays,** and order IDs avoid look-alike characters (0/O, 1/I).

## Interaction and accessibility

19. **The picker switches between bottom sheet and popover using CSS only** (`md:` classes). There's no JavaScript screen-width check, so nothing flashes or goes out of sync when the window is resized.
20. **Choices are real radio buttons** (sizes, colours, payment methods, banks, addresses), visually hidden and styled with `peer-checked:` / `has-checked:`. That gives labels, arrow-key navigation and screen-reader support without extra code.
21. **Colour contrast:** tomato on cream is only 3.2:1, too low for normal text, so tomato is only used as a fill, with ink text on top (5.7:1).
22. **There's one toast store that can show several toasts at once.** An Undo toast is never pushed away by another message. Identical messages are skipped, which also stops React's development double-run from showing a toast twice.
23. **The price breakdown is a proper `<dl>` with same-width digits,** so the amounts line up like a receipt.
24. **Focus is managed after removals and variant changes,** so keyboard users never get dropped back at the top of the page.
25. **Screens open at the top on every route change,** and `scroll-padding` keeps a focused field clear of the sticky header and bars.

## Polish and hardening pass

26. **Tests cover the pure functions only** (Vitest, Node environment): totals, coupons, formatting, card brand, Luhn, expiry, UPI ID, the COD limit (₹4,999 vs ₹5,000) and delivery dates. All the business logic lives outside React, so it can be tested without a browser. `npm test` runs them.
27. **Every product photo was checked by eye for brand logos and the right shoe type.** Most free sneaker photos show Nike, Jordan, adidas, Vans or Converse marks, which would clash with made-up brands. Each photo was picked from Unsplash search results after zooming in to check for logos.
28. **A four-step type scale: `t-page`, `t-section`, `t-item`, `t-label`** (in `index.css`). Every heading and label uses one of these instead of one-off sizes, so screens feel like one product.
29. **Two signature details repeat on every screen: the torn receipt and the rubber stamp.**
    - Price summaries (Bag, Checkout, Success) are receipts with a zigzag bottom edge. The edge is a repeating SVG, and `drop-shadow` is used instead of `box-shadow` so the hard shadow follows the zigzag.
    - Every badge is the same tilted `.stamp`: discount %, Best offer, pair counts, address tag, delivery date, "Applied", PAID.
30. **Shared hover and press states:** `.btn` (lift, then sink into its shadow), `.press` for chips, sizes and stepper buttons, and `.link` for text links (an ink "highlighter" on hover). Interactive elements don't each invent their own.
31. **Motion only where it gives feedback.**
    - The bag badge bumps when the count *goes up*. A counter used as a React `key` replays the animation, and it isn't bumped on first load or when an item is removed.
    - The card's button stamps "Added ✓" for 1.6s.
    - Under `prefers-reduced-motion` these animations are turned off outright. The global rule only shortens durations, not delays, so a delayed stamp would otherwise stay invisible for its delay.
32. **Hand-drawn SVG icons instead of emoji** (`src/components/icons.tsx`). Emoji look different on every phone and broke the brutalist look. The icons are decorative (`aria-hidden`), because the text next to them says the same thing.
33. **After every route change, focus moves to the new page's `<h1>`** (in Layout). Otherwise the pressed link disappears, focus falls to `<body>`, and screen readers announce nothing. It compares with the previous path rather than using a "first render" flag, because React StrictMode runs effects twice in development and would steal focus on first load. Headings focused this way don't show a focus ring, because they aren't controls.
34. **`<main>` has `tabIndex={-1}`,** so the skip link actually moves focus there instead of only scrolling.
35. **Every route sets its own page title** through `usePageTitle()`, for example "Checkout · Kickback" or "Order KB-72L4UL confirmed · Kickback". Single-page apps never change the title on their own.
36. **Placeholder text uses the muted colour (6.3:1).** Tailwind's default is the text colour at 50% opacity, about 3.4:1, which fails contrast.
37. **"Applied" on a coupon is a stamp, not a disabled button.** It's a status, not an action, and a faded button looks broken.
38. **One `ProductImage` component handles slow and broken photos everywhere.** A shimmer shows while loading, the photo fades in, and a sneaker outline (keeping the alt text) replaces a failed image. Its state remembers *which* `src` loaded or failed, so a new `src` starts fresh without an effect.
39. **Long product names wrap (`overflow-wrap: anywhere`), and only listing cards clamp them to two lines.** The full name is still in the alt text, the picker, the bag and the screen-reader text.
40. **The early "coming soon" placeholder became a real Not found page,** since every screen now exists.

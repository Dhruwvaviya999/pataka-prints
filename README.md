# Pataka · prints that go off

A small poster shop that covers the last five screens before "order placed": **listing → bag → coupons → checkout → success**. It's one responsive web build that works from a 360 px phone up to a 1440 px desktop.

- **Live demo:** _add your Vercel link here_
- **Design notes and trade-offs:** [THOUGHT_PROCESS.md](THOUGHT_PROCESS.md)
- **Screenshots:** [screenshots/](screenshots/) (desktop and mobile for all five screens)

## Stack

| | Why |
|---|---|
| **React 19 + TypeScript** | Typed domain models (`Product`, `BagLine`, `Coupon`, `Order`) catch money bugs at compile time. |
| **Vite** | Fast dev server and a tiny config. |
| **React Router** | Real URLs for every screen, plus scroll restoration. Listing filters live in the query string. |
| **`useReducer` + Context** | One plain-data store, persisted to `localStorage`. I didn't need a state library. |
| **Plain CSS + custom properties** | Full control over the look, with tokens in one place. No UI kit. |
| **Vitest** | Unit tests for the parts that must never be wrong: totals, coupons, validation. |

There's **no backend**. Products, coupons, addresses and payments are mocked in `src/data` and `src/api`, and calls are async with a small delay so loading states are real.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (pricing, coupons, card/UPI/address validation)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Deploy: import the repo into Vercel (framework: Vite). `vercel.json` rewrites every route to `index.html`, so deep links like `/bag/coupons` work. Netlify works too, through `public/_redirects`.

## Try these

| To see | Do |
|---|---|
| Payment failure + retry | UPI → UPI ID → `fail@upi`, or card `4000 0000 0000 0002` |
| A working card | `4111 1111 1111 1111`, any future expiry, any 3-digit CVV |
| Catalogue error state | open `/?mockError` |
| Empty search state | search for `xyz` |
| Coupon minimum not met | type `BIGWALL500` with a small bag |
| Expired coupon | type `FESTIVE300` |
| Category coupon | `OPTICAL20` only counts Op Art prints |
| COD disabled | bag over ₹5,000 (e.g. 2 × Tunnel Vision A2 + anything) |
| Sold-out size / product | Hypno Disc A2 · Party Mode |
| Bag survives refresh | add items, reload; also syncs across open tabs |

## Project structure

```
src/
  types.ts            Domain types shared by data, state and UI
  data/               Mock catalogue, colourways, coupons, addresses, banks
  api/                Mock async APIs: catalogue fetch, payment gateway
  lib/                Pure logic, no React: pricing, coupons, payment &
                      address validation, formatting, dates, receipt (+ tests)
  store/              Reducer, persistence, and the useBag() selector hook
  components/         Reusable UI: PosterArt, ProductCard, Sheet, Toast,
                      PriceSummary, VariantSheet, Header/Footer, Icon
  pages/              One file per screen; checkout/ holds its sub-parts
  styles/             Tokens + base (global.css) and one file per area
```

**How the totals stay in sync:** the store only keeps raw facts (bag lines as product id + size + colourway + qty, and the applied coupon code). Every price, discount, coupon saving, delivery fee and payable amount is derived in `useBag()` from `lib/pricing.ts` and `lib/coupons.ts`. The bag, coupons, checkout and success screens all read the same numbers.

## Pricing rules

- Money is in whole rupees and always shown in Indian format (`₹1,299`, `₹12,499`, `₹1,00,000`).
- **Delivery** is free only for orders **above ₹999** (subtotal after product discounts, before the coupon). At ₹999 or less it's ₹49, and the bag shows how much more unlocks free delivery.
- **Coupons:** one at a time. The minimum order is checked on eligible items. Percentage coupons are rounded down and capped. If the bag changes and a coupon no longer qualifies, it stays visible with the reason but stops discounting.
- **Cash on delivery** is only offered when the payable amount is under ₹5,000.
- Max 5 of the same print and variant per order.

## Accessibility

Labelled inputs with field-level errors (`aria-invalid`, `aria-describedby`). A visible focus ring everywhere. A skip link. Focus moves to the new page heading after navigation. Native `<dialog>` for sheets (focus trap, Escape). Toasts are announced with `aria-live`. Tap targets are 44 px or more. Animations respect `prefers-reduced-motion`.

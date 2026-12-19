# Thought process

## The idea: loud shop, calm checkout

Pataka sells original posters from small, made-up studios. The name means firecracker, and the shop is built to feel like one: giant condensed type, a lime ticker, rotated discount stickers, and hard ink borders that make each card feel hung on a wall.

As you move towards payment, the UI deliberately **calms down**. Checkout drops to white surfaces, thin lines and one blue accent, with a progress indicator and a quiet "Secure checkout" label. The brief says this screen has to earn trust, so it shouldn't shout. The success screen gets the bang back with a firecracker burst around the confirmation tick.

## Key decisions

**Generated art instead of stock photos.** Every poster is drawn in SVG from a seed (`components/PosterArt.tsx`), in four styles: Bauhaus tiles, Swiss type, Memphis confetti and Op Art. This has three benefits:
1. Images can never break or load slowly.
2. The store looks like nobody else's.
3. Picking a colourway in the variant sheet recolours the actual product image, which most shops fake with a swatch.

Hovering a card (or swiping on mobile) shows the same print framed in a room, for scale.

**Store raw facts, derive everything else.** The reducer stores bag lines (product, size, colourway, quantity) and a coupon code. Nothing else about money is stored. Every total comes from one pure function, so the bag, coupons, checkout and success screens can't drift apart. The order snapshot taken at payment is the only copy of the numbers, and that's on purpose: a receipt shouldn't change if prices do.

**Coupons explain themselves.** Each coupon is evaluated against the current bag and returns a status, a saving and a human reason ("Add ₹400 more to unlock", "Add ₹1 more of Op Art prints to unlock", "Expired on 16 Dec 2026"). Typed codes get specific errors for each failure, not a generic "invalid coupon".

**Rules I had to pick, and why:**
- *Free delivery is judged before the coupon is applied.* Otherwise applying a coupon could knock the order under ₹999 and add a delivery fee, which feels like a punishment.
- *"Above ₹999" is taken literally*: ₹999 itself still pays ₹49, and free delivery starts at ₹1,000. The UI copy says "above ₹999", and at exactly ₹999 the bag says "Add ₹1 more". Primary School A2 costs exactly ₹999, so the edge is easy to test.
- *A coupon that stops qualifying isn't silently deleted.* It stays visible with the reason and stops discounting. If the shopper adds back an item, it works again.
- *Percentage discounts round down* so we never over-discount by a rupee.
- *COD uses the final payable amount* (under ₹5,000), since that's the cash the courier collects.

**The Pay button.** It always shows the exact amount and stays disabled until the chosen method is valid, with a line underneath saying what's missing. A `ref` guard blocks double taps even before React re-renders the disabled state. Failures (`fail@upi`, cards ending 0002) open a calm dialog that says no money was taken and offers retry or another method.

**Card safety in a mock.** Card fields use `autocomplete="off"` so browsers don't autofill a real saved card into a demo. A notice gives a test card number. Card data is never written to storage: only the masked label ("Visa •••• 1111") goes into the order.

## Trade-offs

- **Bundled catalogue instead of a mock API service.** The data ships with the app but is fetched through an async function with latency, so loading, skeleton and error states are genuine. Swapping in a real endpoint means changing one file (`api/catalog.ts`).
- **Context + `useReducer` instead of Redux or Zustand.** The state is small and plain. The trade-off is that every consumer re-renders on any change, which is fine at this size.
- **Plain CSS instead of a component library.** It took more effort, but the look is entirely my own. Styles are global but namespaced per component, and they're split by area.
- **Orders live in `localStorage`.** The success page survives a refresh, but an order link won't open in another browser. The page handles that with a clear "can't find that order" state.

## With more time

- Automated tests: unit tests for the pricing and coupon rules, component tests, an end-to-end run of the full flow, and an axe accessibility check in CI.
- A product detail page with a zoomable poster and size comparison against furniture.
- A real stock model: sizes selling out while they sit in a bag, with a warning at checkout.
- Server-side coupon validation and idempotency keys on payment, which are the two things a mock can't really prove.
- Code-splitting per route (the bundle is ~124 kB gzipped, mostly React and fonts).

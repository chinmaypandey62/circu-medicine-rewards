# Improve product pages, checkout, cart, account, returns and help

**Context:** Circura, a React (TanStack Start) customer site for an online pharmacy in India with medicine-waste
take-back and Eco Wallet points. Every page exists and works; this plan improves the pages an audit found thin or
unfinished. Branch `complete-prototype` in /home/unthinkable-lap/Setup/Personal/circu-medicine-rewards-main.
Dev server already runs at http://localhost:5175 (do not start or stop it). The browser pane may be shared; prefer
curl, tests and short checks.

## Global Constraints

1. **No prototype or demo warnings anywhere** (the client's instruction): no "prototype", "demo", "simulated",
   "sample", "fictional", "in this browser", "no charge", "nothing is sent" wording in any visible text or page
   description. Copy describes the real service. Exception: the existing "Simulate delivery / collection /
   verification" buttons stay (testers need them); they may be restyled.
2. **Medicine copy:** no medical claims and no dosage advice. Use only "Use as directed on the label or by your
   doctor." For items not collected, say only: "Not collected. Ask your municipal corporation or a local authorised
   biomedical waste facility where to take it." No other disposal advice.
3. **Accepted in the return bag** (exact strings in `wasteTypes`): Empty medicine cartons; Empty non-sharp blister
   packs; Expired tablets in original sealed packs. Everything else is not collected. A verified return earns
   `RETURN_POINTS` (80). Points: 1 point = ₹1; at most 100 points and 20% of the subtotal per order. Delivery is
   free from ₹499, else ₹40 (`cartTotals` in `src/lib/circura/state.ts`).
4. **Design system** (`src/styles.css` end section "Circura system" and `src/styles/app-pages.css`): Onest type;
   tokens `--p-ink #244b3c`, `--p-surface #e8efe5`, `--p-bg #f7f5ee`, `--p-accent #d9a45b`, `--p-muted #4b725b`;
   buttons `.btn .btn--primary` (filled forest, 48px) and `.btn .btn--secondary` (underlined text button); `.link`;
   product card `.pcard` (square image, `object-fit: contain`, never cropped). New page CSS goes in
   `src/styles/app-pages.css`, scoped under the page's own class. No text under 13px; every control at least 44px
   tall; visible labels; errors under their field; keyboard reachable; nothing scrolls sideways at 375px.
   Product photographs are always shown whole (1:1, `object-fit: contain`).
5. **Do not touch** `src/routes/index.tsx` (Home), the hero/journey CSS, `public/assets/` (kit files) or
   `src/routeTree.gen.ts` by hand.
6. **Copy:** plain sentences, sentence case, headings name a thing, buttons are a verb and an object, no
   exclamation marks, no invented reviews, ratings or statistics.
7. **Checks before reporting:** `bun run test` passes; `bunx tsc --noEmit` prints nothing; each changed route
   returns 200 from http://localhost:5175.
8. **Commits:** small, staged by explicit path only (never `git add -A`, `git add .`, `commit -a`); run
   `git diff --cached --stat` before each commit. Messages plain, never mentioning Claude, Anthropic or AI, with no
   Co-Authored-By trailer. Never push.

---

### Task 7: Honest catalogue and full product description pages

**Files:** `src/lib/circura/catalogue.ts`, `src/routes/product.$productId.tsx`, `src/styles/app-pages.css`,
new tests in `src/test/catalogue.test.ts`; adjust any test that asserts old product names.

1. **Catalogue** (keep every product `id`; names must match the text printed on the pack photo):

   | id | name | category | pack | image | rx |
   |---|---|---|---|---|---|
   | everyday-care | Everyday Care Tablets | Everyday Care | Pack of 10 tablets | everyday | no |
   | prescription-care | Everyday Care Forte | Everyday Care | Pack of 10 tablets | everyday | yes |
   | daily-wellness | Daily Wellness Capsules | Vitamins & Wellness | Bottle of 30 capsules | wellness | no |
   | wellness-plus | Daily Wellness Capsules, 60 | Vitamins & Wellness | Bottle of 60 capsules | wellness | no |
   | first-aid-kit | First Aid Kit | First Aid | Kit of 12 pieces | firstAid | no |
   | family-care | First Aid Kit, Family | Family Care | Kit of 24 pieces | firstAid | no |
   | gentle-skin | Gentle Care Cream | Skin & Personal Care | Tube of 100 ml | skin | no |

   Remove `health-device` and the "Health Devices" category (`categories` lists only categories that have
   products). Keep prices and MRPs as they are. Add to `Product`: `form` (Tablets, Capsules, Kit, Cream),
   `storage` (one plain line, e.g. "Store below 25 °C in a dry place, away from sunlight."), and `returnParts`:
   a list of `{ part, collected, note }` describing what happens to each part when it is finished:
   - tablets (both Everyday Care items): Empty blister strips → collected; Carton → collected; Expired tablets in
     the sealed pack → collected.
   - capsules (both Daily Wellness items): Carton → collected; Glass bottle → not collected.
   - kits: Kit box → collected; Used dressings → not collected.
   - cream: Carton → collected; Tube → not collected.
   Every not-collected note is exactly the sentence in Global Constraint 2.
2. **Product page** (`/product/$productId`), in this order:
   - a breadcrumb `Home / Shop medicines / <category>` (links: `/`, `/shop`, `/shop?category=<category>`);
   - left: the photo, whole, on the light ground; right: category label, name (h1), pack, price with MRP struck
     and "<n>% off" and "You save ₹<x>", a quantity stepper (1 to 10) and "Add to cart" (adds that quantity in one
     action; add a reducer action or dispatch the existing one n times, with a test either way), "View cart";
   - under the buttons a delivery line from the live cart: "Free delivery on this order" when the cart subtotal
     with this item reaches ₹499, else "Add ₹<x> more for free delivery";
   - the prescription notice (existing) for rx items;
   - a details table (`dl`): Form, Pack size, Prescription (Needed / Not needed), Storage, How to use ("Use as
     directed on the label or by your doctor.");
   - a "When it's finished" panel: the `returnParts` as rows with a clear Collected / Not collected marker, then
     "Add a waste return at checkout and earn 80 points once our partner checks the bag." with a link to
     `/return-waste`;
   - "More in <category>" (or "You may also need" when the category has one product): up to 3 other products as
     `.pcard` cards;
   - on screens under 640px a sticky bottom bar with the price and "Add to cart" that appears once the main
     "Add to cart" button has scrolled out of view (IntersectionObserver), never covering content at the very
     end of the page (add bottom padding while it shows);
   - remove the line "Prices are in INR. No charge is made.";
   - page description (meta): "<name>, <pack>. <short description>".
3. Tests: catalogue (7 products, every category has a product, every not-collected note equals the constraint
   sentence, names unique) and the add-with-quantity behaviour.

### Task 8: Checkout and cart polish

**Files:** `src/routes/checkout.tsx`, `src/routes/cart.tsx`, `src/components/circura/form-field.tsx` (if a shared
upload field fits there), `src/styles/app-pages.css`, tests for any new pure logic.

1. **Checkout:**
   - a numbered step header above the form: 1 Address, 2 Prescription (only when the cart has an rx item),
     3 Waste return, 4 Payment; each form section gets its number in its heading; the header marks a step done
     when that section is valid (address chosen, file chosen, return valid or off, payment chosen);
   - prescription upload: replace the raw file input's look with a labelled drop zone (the real `<input
     type="file">` stays, visually hidden but focusable, with the label as the click target); show the chosen
     file name with "Replace" and "Remove"; accepted types PDF, JPG, PNG; remove the hint "Only the file name is
     kept.";
   - payment: the three options as selectable cards (radio inputs inside labels, a clear selected state, a
     lucide icon each: Smartphone for UPI, CreditCard for Card, Banknote for Cash on delivery);
   - waste return: the toggle row shows a "+80 points" badge (amber) and one line "Hand the closed bag to the
     rider when your order arrives.";
   - order summary: item thumbnails (48px, whole), "You save ₹<x>" (sum of MRP minus price), the points discount
     line updating live when "Use my points" is on, and the total.
2. **Cart:**
   - a free-delivery progress bar above the summary: "Add ₹<x> more for free delivery" with a bar filling toward
     ₹499, or "Free delivery unlocked" when reached (`role="progressbar"` with aria values);
   - "You save ₹<x>" line in the summary; thumbnails 96px (64px on phones), whole;
   - the return tip becomes a small card: "Add a waste return at checkout and earn 80 points." with a link
     "See what we collect" to `/return-waste`.
3. Tests: savings and free-delivery-gap helpers (pure functions in `src/lib/circura/checkout.ts` or a new
   `pricing.ts`).

### Task 9: Account, Return Waste, Help and leftover wording

**Files:** `src/routes/account.tsx`, `src/routes/return-waste.tsx`, `src/routes/help.tsx`,
`src/routes/order.$orderId.tsx`, `src/components/circura/shared.tsx` (OrderDetails, ReturnHistory),
`src/lib/circura/help.ts`, `src/styles/app-pages.css`.

1. **Leftover wording (Global Constraint 1):** rewrite every visible line that mentions "this browser", "server",
   "only the file name is kept" or similar in `account.tsx` and `order.$orderId.tsx` (find them with
   `grep -rn "browser\|server\|file name" src/routes src/components`). The privacy tab keeps its sign-out and the
   clear-data action, worded as "Clear my data" / "Remove your orders, returns, points and addresses and start
   again."; describe what is kept in plain terms ("Your name, email, phone, addresses, orders, returns and
   points are saved to your account.").
2. **Account orders:** each order card shows item thumbnails (48px, whole) with names and quantities, a clear
   status timeline (Confirmed → Prepared → Delivered) styled as a small stepper, and the "Simulate delivery"
   button styled as `.btn .btn--secondary` aligned with the card's actions. Same treatment for return cards'
   simulate buttons.
3. **Return Waste:** replace the three text-only "How returns work" steps with three cards, each with a lucide
   icon (ShoppingBag, Truck, BadgeCheck), a title and one line; add a "How to pack the bag" checklist (four
   items: Keep tablets in their original sealed packs; Flatten empty cartons; Put everything in one closed bag;
   Keep the bag away from children until the rider arrives) styled as ticked rows; keep the accepted and
   not-collected lists and the booking and tracking parts.
4. **Help:** at the top, three quick-help cards linking to `/account?tab=orders` (Track an order),
   `/return-waste` (Book a return) and the prescriptions FAQ group (Prescriptions); a search field above the FAQs
   that filters questions and answers as you type (case-insensitive), shows "No questions match <query>" with a
   "Clear search" button when nothing matches, and keeps the group headings only for groups with matches.
   Test the filter as a pure function.

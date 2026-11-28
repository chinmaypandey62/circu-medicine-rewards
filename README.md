# Circu Medicine Rewards

Build CIRCURA, a polished, responsive customer-facing website prototype for a sustainable online pharmacy and medicine-waste return service in India.

IMPORTANT SCOPE:
- Build one customer-facing website only. Do not create separate admin or collection-partner apps.
- This is a high-fidelity interactive prototype, not a production pharmacy. Use clearly simulated/sample data and simulated payment, prescription verification, delivery, waste collection, and reward verification. Do not imply real medicines can be purchased or actual waste pickups can be booked.
- Use the platform's default stack, but keep the implementation straightforward and componentized.
- The user has supplied a CIRCURA logo image in the conversation. Use the supplied logo if available in project assets; otherwise create a clean temporary text/logo treatment and make it easy to replace. Do not invent a different brand mark.
- Brand palette from the project brief: forest green #244B3C, sage #71977A, mist #E8EFE5, ivory #F7F5EE, amber #D9A45B.
- Brand concept: customers order medicines, hand over eligible medicine waste during delivery, and earn Eco Wallet points after simulated verification. Tagline: “Care comes full circle.”

CORE NAVIGATION:
Home, Return Waste, Shop Medicines, Eco Wallet, My Account, Help & Support. Include responsive desktop navigation and mobile menu.

PAGES/FEATURES:
1. Home: prominent hero explaining Order → Return → Reward, medicine search, featured categories, how-it-works steps, sustainability message, featured products, clear calls to action.
2. Shop Medicines: searchable/filterable product catalogue with sample products, categories, prices in INR, product cards, product detail view, add-to-cart.
3. Cart and checkout: quantity changes, remove items, totals, address form, simulated payment choice, prescription upload UI for sample prescription-required items, optional medicine-waste return request and collection slot selection. Clearly label checkout as a demo.
4. Return Waste: explain accepted and excluded items with safe handling guidance, return request flow, packaging instructions, selected collection slot, demo status tracking. Avoid giving unsafe disposal advice; direct users to local authorised guidance for excluded/hazardous items.
5. Eco Wallet: available, pending and redeemed points; transaction history; redemption on eligible demo orders; clear sample/demo labels.
6. My Account: editable demo profile, saved addresses, order history, order detail/status, return history.
7. Help & Support: FAQs, ordering guidance, prescription guidance, waste return FAQs and contact form UI (demo).

INTERACTION REQUIREMENTS:
- Cart and demo user state persist with local storage.
- Search and category filters work.
- Product add/remove/quantity updates work.
- Checkout validates required fields and produces a demo order confirmation.
- Waste return selection is captured with the order and shown in return history.
- Simulated verification can move points from pending to available through a clearly marked demo interaction/status; prevent duplicate credits.
- Navigation links and buttons must work; no dead controls.
- Responsive, accessible focus states, semantic labels, readable contrast, empty states, validation and useful feedback.
- Use realistic but clearly fictional sample products and data. No medical claims or dosage advice.

DESIGN DIRECTION:
Premium, calm, modern healthcare + sustainability. Warm ivory page background, forest green primary elements, sage/mist supporting surfaces, amber accents for rewards. Generous whitespace, refined typography, rounded but restrained cards, subtle motion, crisp icons, strong visual hierarchy. Avoid generic template appearance, excessive gradients, clutter, or overly playful illustrations. Make the logo prominent but not oversized.

Deliver a cohesive, working prototype with all requested pages and connected user journeys. Start by implementing the complete customer experience rather than only a landing-page mockup.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/204e3111-d043-4c7c-a3fe-02b6a1e9f200).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

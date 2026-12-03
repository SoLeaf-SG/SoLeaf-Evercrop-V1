# EverCrop V2

## Implementation

- Eleven HTML entry points share the Manrope and Inter design system. The public site positions EverCrop as farm sales software and gives shoppers a separate entry point.
- The homepage walkthrough connects a WhatsApp enquiry, inventory validation, a two-pack Kai Lan order, a simulated PayNow request, farm pickup and progress towards the shopper’s produce box. Replay resets its isolated state.
- The farm workspace groups operations, sales and administration. The overview derives revenue, incoming orders, fulfilment and available packs from local demo records. Orders retain their status workflow and add separate payment and fulfilment indicators and a keyboard-operable detail dialog. Inventory retains editing, creation, removal and visibility controls. The assistant preview is available from the navigation.
- The shopper home surfaces available produce, demo farms, recent orders and rewards. The interactive stall and product grid share the same category and farm filters, product catalog and persistent basket. The grid is also the fallback when the browser cannot display the 3D stall.
- Harvest Box capacity, pricing, AI recipe fallback, fulfilment and demo checkout use the existing rules. Tree thresholds, check-in bonuses, order rewards and invite behavior use the existing state. The map retains Leaflet, OneMap attribution and the offline map.
- Pricing and plan terms, route files and hash destinations, local storage keys, account roles, promotion data and settings were retained.

## Assets

The existing produce atlases are reused for the store, homepage and inventory. The illustrative greenhouse image at `assets/singapore-hydroponics.webp` was generated with the built-in image tool and optimised for the site. It depicts a fictional facility.

Image prompt:

> Photorealistic editorial website hero photograph of a Singapore commercial hydroponic vegetable farm inside a modern tropical shade-net greenhouse. Horizontal wide view, orderly elevated pale hydroponic channels with lush chye sim and kai lan, steel supports, humid soft daylight, one Singaporean farm operator tending crops in the midground. Rich natural greens, credible urban agricultural infrastructure. No signage, logos, lettering or overlays. Illustrative fictional facility.

## Prototype scope

Accounts and portal state are stored in the browser. Farm inventory and the shopper catalog use separate datasets. Map listings and trend charts are illustrative. The order and payment flows simulate transactions. Contact and password reset simulate submissions. Referral links use the existing demo behavior without backend attribution.

The optional AI assistant, campaign drafts and recipe suggestions still use the existing `/api/chat` Vercel function. A deployment needs `GROQ_API_KEY` to generate replies. The redesign preserves the buildless static files and serverless route layout. It was implemented in the local checkout.



## Verification

- Playwright with Microsoft Edge opened nine public and authentication pages and fourteen portal views at 360, 390, 768, 1024 and 1440 pixels. The 115 route-and-width checks found zero page-level horizontal overflow, uncaught JavaScript errors or missing local resources.
- Browser scenarios covered the connected sales demo and replay, demo sign-ins, both registrations, role redirects, order search and details, order status and stock persistence, promo codes, campaign drafting with a mocked AI response, language persistence, stall-to-grid basket continuity, Harvest Box checkout, tree check-ins, offline map selection and contact and reset feedback.
- The mobile basket opened, applied the delivery fee and closed with Escape. The static link audit resolved local HTML destinations, assets and hash targets. JavaScript syntax checks and `git diff --check` passed.
- Captures include the deployed V1 homepage and local V2 homepage, farm overview, shopper home, 3D stall, grid, Harvest Box and mobile basket. The browser runs used the map fallback and a mocked or disabled AI endpoint. Live OneMap tiles and an authenticated Vercel deployment were outside the local test environment.

- Axe reported zero automated WCAG A/AA violations on the nine sampled desktop screens after contrast, map semantics and Harvest Box button names were corrected. This was an automated sample of the interface.

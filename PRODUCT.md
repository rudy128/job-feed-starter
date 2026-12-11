# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students and recent graduates in India looking for their first job or internship. They arrive with a role in mind ("analyst", "designer", "intern") and often a city, usually on a phone.

## Product Purpose

firstrole is a job board that lists only roles a fresher can actually apply to. Success means a fresher finds relevant openings in seconds and reaches the original post without wading through senior roles or duplicates.

## Positioning

Every listing accepts 0 to 1 years of experience, judged by the lowest number in the range ("0-2 yrs" counts). Reposts that differ only in case or tracking links are merged, and city spellings are unified ("bangalore" becomes Bengaluru).

## Operating Context

Search by role and city, browse by role or city, open a job for details and follow the link to the original post. Past searches are remembered in the browser.

## Capabilities and Constraints

- Data comes from the FastAPI service (`/jobs`, `/jobs/{id}`, `/cities`); search matches job titles only.
- Listings have title, company, city, experience text, posting date and a link. No descriptions, salaries or logos exist; do not invent them.
- Light mode is the default; dark mode only when the visitor picks it.
- Hosted on Vercel.

## Brand Commitments

- Name: firstrole.
- Display font: The Seasons, supplied in `web/public/`.
- Logo: a simple monochrome human figure, no background.
- At most three font sizes across the site.
- No purple or neon gradients.
- Hero imagery: a young woman at her laptop (Unsplash eQryxYGXsu0), full-bleed.
- Landing layout and feel follow healthleap.ai as the reference the user chose.
- Present it as a real product (no "fictional listings" note).

## Evidence on Hand

`data/jobs.json`: 325 posts, 300 after deduplication, 206 for freshers, 8 companies, 7 cities. No testimonials, press, salary data or user counts exist; do not fabricate them.

## Product Principles

1. Honest list over big list: fewer, truly fresher roles beat volume.
2. Search first: the fastest path is type a role, see matches.
3. Get out of the way: the job's original post is the destination.

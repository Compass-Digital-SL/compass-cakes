---
name: Bramble & Tier
world: a cake studio counter, one layer cake assembled on a porcelain stand
colors:
  ground: "#F4EEF5"        # meringue lilac, page background
  ground-deep: "#ECE2EE"   # alternate band
  raised: "#FFFBFD"        # cards, wizard, ticket
  hairline: "#E0D0DE"
  ink: "#2B1426"           # primary text
  ink-2: "#5C4258"         # secondary text
  ink-3: "#765E72"         # muted text (passes 4.5:1 on ground)
  accent: "#B8174F"        # raspberry, the one accent
  accent-deep: "#95103F"   # hover and pressed
  accent-wash: "#F7DBE6"   # selected choice fill
  support: "#D7E6CC"       # pistachio, used only inside the cake and swatches
  error: "#9E2A1C"
  ok: "#3C6E45"
typography:
  display: { family: "Yeseva One", weight: 400, sizes: { display: "clamp(2.6rem, 6vw, 5.2rem)", h2: "clamp(2rem, 4vw, 3.2rem)", h3: "1.45rem" }, line-height: 1.05, tracking: "-0.01em" }
  body: { family: "Mulish", weights: [400, 600, 800], sizes: { lead: "1.2rem", body: "1rem", caption: "0.85rem" }, line-height: 1.55 }
spacing: 4px grid (4, 8, 12, 16, 24, 32, 48, 72, 112)
radius: { control: 10px, card: 16px, panel: 20px, pill: 999px }
elevation: { card: "0 1px 0 #E0D0DE, 0 18px 40px -24px rgba(43,20,38,.35)", pill: "0 10px 30px -12px rgba(43,20,38,.4)" }
motion: { fast: 160ms, base: 320ms, slow: 700ms, easing: "cubic-bezier(.2,.7,.2,1)" }
breakpoints: { phone: 560px, tablet: 900px }
---

# Bramble & Tier design system

Bramble & Tier is a fictional layer-cake studio, built by Compass Digital as a showcase concept.
The page is one cake being built, tier by tier, while the visitor scrolls.

## Hero
Photographic hero: a bakery display case. Scrolling pushes the camera into the case (CSS 3D zoom
with pointer parallax) until the case gives way to the 3D stage.

## 3D
three.js (bundled locally from npm 0.187.0) draws a procedural layer cake on a porcelain stand:
crumb and bump textures made on a canvas, jam layers, buttercream with clearcoat and sheen, a
raspberry drip, instanced raspberries, rosettes or sugar flowers. Drag turns the turntable. Without
WebGL, under reduced motion, or on small low-power devices a CSS cake built from the same choices
takes its place.

## Scroll story
Snap chapters, one per stage: sponge (the tiers drop onto the stand), filling (the stack closes as
jam spreads), icing (the buttercream climbs the sides), decoration (drip and berries), ready (the
cake turns, drag to spin). Past cakes are a stacked deck that deals out into a grid. The build
section moves the same cake beside a wizard so the visitor's own choices rebuild it.

## Navigation
A floating pill at top centre, never a full-width bar. It shows the brand mark, five tier bars
that fill as the story goes, and the current chapter. Tapping opens a short chapter menu.

## Order form
A six-step wizard (size, sponge, filling, finish and colour, topping, details) with a rail of tier
bars, a live preview, and an order ticket at the end that opens WhatsApp or email with the text
written out. Nothing is paid or booked on the page.

## Do
- Keep raspberry for actions, the current step and the ticket ribbon only.
- Use real cake photographs, a different one per chapter.
- Label sample flavours, sizes and the gallery as sample data.

## Don't
- No prices, reviews, ratings, opening hours or years in business.
- No eyebrow labels, gradient text, glass panels or glows.
- No full-width nav bar or plain contact form: those belong to other pages in the showcase.

# PUGO — born cute, wanted legend (NFT landing page)

A story-driven landing page for a fictional 1,000-piece NFT collection. Pugo was bred to be cute and wanted to be legendary. Tonight he delivers noodles in the rain, and between stops he dreams of eight lives he could have had.

It takes cues from character-led NFT sites (cinematic character art, paper-textured type, handwritten notes), but the structure and every idea here are original. Demo project: there is no token, no contract and no sale. The wallet and the mint are a demo.

Designed and developed by Maksym Martyniuk (MARTINM).

**Live:** https://martinn25.github.io/pugo/

## Open it

Open `index.html` in a browser. No build step and no server needed.

## The scenes

The page is built as full-bleed scenes driven by giant type and art, with no cards, chips or label pills.

1. **Hero.**
   - A giant paper "PUGO" stands behind the cut-out pug, with rain falling.
   - A receipt "Order #0001" sits to the side, next to a rotating "Mint a life" disc.
   - On scroll the letters drift apart and the pug leans toward the pointer.
2. **The plan vs the shift.**
   - A full-screen drag slider: the puppy dreaming of rockets and crowns against the soaked courier he became.
   - Each half carries its own giant word. Reality sweeps in on its own the first time you see it.
3. **Eight lives** (the collection).
   - A pinned 3D flight: the camera moves forward through eight portraits floating in the dark.
   - A large caption (number, name, handwritten quote) follows the nearest portrait and switches to the side opposite it.
   - The flight ends on the 1-of-1 courier, front and centre. Click any portrait to open it with its traits.
4. **Adopt a life** (mint).
   - Huge headline, three tilted portraits drifting at different speeds, and the order as a receipt: quantity, total and supply.
   - "Place order" connects a demo wallet, then delivers and reveals what you got.
   - "Delivered to you" is saved in `localStorage`.
5. **The ride home** (roadmap).
   - A pinned clock dial over the biker pug: the hand moves through five stages and the stage text swaps as it goes.
6. **Ask the pug** (FAQ).
   - Big-type questions next to the explorer portrait. The answer types itself out.
7. **Sunrise.**
   - The page slowly warms from night to dawn.
   - The monk pug rises in front of "You were Pugo too", with #SavePugo and the final call.
8. **Footer** with the Terms and Privacy dialogs and "Let's build yours".

Also: a paw cursor that turns orange over anything clickable, and a fading paw print where you click.

## Tech

- HTML, CSS and vanilla JS. No libraries.
- One rAF loop drives every scene: hero, the 3D flight (CSS `perspective` + `translate3d`), order parallax, roadmap dial and sunrise.
- Fonts: Archivo (variable width), IBM Plex Mono (receipts), Mrs Saint Delafield (handwritten notes).
- Supports `prefers-reduced-motion`. Add `?instant` to the URL to skip the easing for screenshots.

## Art

All character images were generated for this project as one consistent pug. The hero and monk pugs were cut out from green-screen renders.

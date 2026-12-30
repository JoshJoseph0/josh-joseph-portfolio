# Portfolio refinement — 25 October 2026

## Reference lock

Build target: the existing live portfolio. Preserve the walking people, cream paper, green/yellow/orange shapes, Anton display type and individual project identities. Improve the reading order and evidence rather than replace the brand. The playground has its own quieter Apple-inspired material and system typography, as requested by Josh.

Research: Refero was attempted but unavailable without a subscription. No subscription was purchased. Used the existing portfolio as the primary visual reference, Refero's bundled craft guidance, and these live guides:

- [Better Layout — Jakub Krehel](https://www.aiuxplayground.com/skills/better-layout): shared alignment, content-driven responsive layouts, grouping with space and clear importance.
- [WCAG Accessibility — Addy Osmani](https://www.aiuxplayground.com/skills/wcag-accessibility): meaningful alternatives, native controls, visible keyboard focus, generous hit areas, reduced motion and text feedback.
- [Apple HIG — Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons): clear actions, recognizable states, limited primary emphasis and 44-point hit regions. Adapted to web controls; no claim of native Apple implementation.

## Decisions and influences

- Natural vertical route: introduction → six projects → about/CVs → playground → contact. Removed the pinned horizontal project reveal to make screenshots and project descriptions easy to read.
- Promote Virgin Money and Home-Start alongside George and Midnight. Show actual source screenshots, captions and full-resolution links. Explicitly distinguish concepts, ongoing work and prototypes.
- Keep Six Million restrained and contextualised as Holocaust remembrance, with a USHMM historical source. The illustrative graphic is labelled; it is not represented as a six-million-point rendering.
- Playground: retain the original 20 experiments and add 20 self-contained pieces. Quiet neutral surfaces, system type, restrained blue, pastel content and visible state changes. No unsolicited audio, networking or data submission.
- Reject generic promotional metrics, invented outcomes, fake product screenshots, heavy motion that blocks reading and blanket rounded-card styling across the portfolio.

## QA

Local links/assets checked; JavaScript syntax checked; all 20 new controls exercised in browser, including empty search and code viewer. Desktop and 390-pixel iframe previews inspected. The existing hero pickup script was adapted to the new section structure. Deployment is verified against the existing GitHub Pages URL before delivery.

## Feedback to collect

Does Virgin Money feel like the strongest opening project? Does the playground have the right balance of calm and play? Keep these as open questions for the next design pass; do not infer preferences from silence.

## User correction — preserve the side-scrolling layout

Josh explicitly rejected removal of the original side-scrolling scene and asked for essentially the same design with light tightening. Restored the original hero-to-project transition, name docking, shared crowd camera, tilted project covers and project-opening motion. Added Virgin Money and Home-Start to that same gallery; retained all six case studies and the 40-experiment playground. This preference supersedes the earlier decision to replace the pinned reveal with vertical editorial rows. Future passes should preserve the existing choreography unless Josh specifically asks to change it.

Josh clarified that the Virgin Money work has been handed in and is going into its app. Updated its public status to submitted app work, being taken forward for the app. Screenshots remain accurately described as early design stages; no release date or shipped metrics have been invented.

## Layout and interaction audit

Reviewed all eight routes at 320, 390, 768 and desktop widths. Also checked the gallery at 1024×600, 1024×768 and 1440×900. Preserved the original orange scene, oversized typography, cover tilts and side-scrolling transition.

Fixed mobile project-number edge clearance, short-laptop gallery alignment, screenshot-caption size and spacing, stacked the Virgin Money screenshots on phones, removed a duplicated Home-Start credit, enlarged mobile header targets, and kept the walking crowd out of project cards and captions. Adjusted gallery anchor navigation to complete the six-card transition and restore direct links on the vertical fallback.

Exercised the original 20 and the new 20 playground pieces. Checked form feedback, no-results search, undo, reorder, disclosures, timer reset/pause, audio start/stop, code-viewer layout, and a downloaded standalone orbit demo. Updated the small project-search experiment to include all six projects. Browser checks found no horizontal page overflow, missing images, or console errors in the final tested states. Internal assets, fragment targets, unique experiment IDs, PDF signatures and changed JavaScript syntax also passed.

Screenshots and responsive measurements are saved outside the published site in the task's outputs/portfolio/qa folder. This is browser-based QA at the tested sizes; it is not a claim of certification or identical behaviour in every browser/device.


## Scrollcraft refinement — 30 October 2026

Preserved the side-scrolling scene, oversized name docking, shared crowd and tilted project shelf. Added a live practice description and explicit project link, fading that small introduction during the existing scene transition. Crowd pathfinding now reserves that text area. Added a thin reading-progress line, larger phone captions, a three-column natural-flow gallery for 901–1199px laptops, and focus transfer for desktop scene anchors. The home link now appears when reached by keyboard before the name docks.

Visual checks used browser iframe viewports at 1440×900, 1024×768 and 390×844, plus the browser's ordinary viewport. Checked the opening, an intermediate scene frame, project destination, paused-motion fallback and keyboard home-link focus. Pausing motion disables the pinned scene; restoring it re-enables the existing choreography. Homepage local references (57) resolve, and changed JavaScript passes syntax checks. Browser iframe checks are not physical-device testing or a full audit of the unchanged playground/case-study interactions. No new media or paid dependencies.

## Motion continuity - 31 October 2026

Preserved the palette, Anton/Barlow Condensed, content, six projects, people, cover tilts and hero-to-gallery scene. The second name line now loses its hero indent during docking, matching the actual header alignment. Wheel smoothing settles sooner (.12 interpolation, .9 wheel multiplier); cover feedback settles in .18s and returns in .24s. Removed the page-wide GSAP lag-smoothing override. Cover offsets clear immediately on keyboard focus, motion preference and pointer-capability changes. Reduced motion also cancels an in-flight project opening. Hidden tabs suspend Lenis; returning resumes it. Same-page scene links now also validate origin and query.

References: existing live site and notes remain the visual target; Refero bundled motion guidance supplies continuity, shorter feedback and interruptibility. Scrollcraft verification guidance informs intermediate-frame, reverse-scroll and fallback checks. No new visual direction or media.

QA: Chrome desktop 1440x900 at opening, 25/50/75/100% of the pinned scene, then reverse to 50% and opening. Docked name lines align within .001px. Project opening and browser Back restore the page without an overlay. Keyboard navigation removes the pin and reaches project links; dynamic reduced motion clears hover offsets and removes the pin. Checked 320x700, 390x844, 1024x768 and desktop reduced motion; six cards, loaded images, no horizontal page overflow or JavaScript errors. Screenshots and test results are kept outside the published repository. These are browser checks, not physical-phone testing.

## Genjutsu follow-up - 31 October 2026

Used AThevon/genjutsu at 1f518a71378b15d423389e546e767cffc86e14c3 as an audit of the established direction. Modules read: design-audit, motion-principles, gsap, canvas-generative and mobile-principles. No new interaction concept, design system, dependency or visual effect.

Fixed invisible hero controls remaining interactive after their opacity reaches zero. They become inert only while faded out in the horizontal scene, and restore on reverse scroll or scene teardown. The walking canvas now uses its pending animation frame instead of repainting again for each scene-update event; paused people still redraw as the camera moves.

In the same one-second desktop wheel-scroll probe, canvas paints changed from 226 over 99 browser animation frames to 99 over 99 frames (about 56% fewer paints). This measures duplicate work, not a guaranteed frame rate or a physical-device benchmark. Kept all six projects, content, typography, colours and choreography.

Verified paused crowd camera movement, faded control inertness and reverse-scroll restoration; repeated desktop intermediate frames, project navigation/Back/Escape, resize, pause toggle, keyboard and reduced-motion checks, plus touch-emulated 320/390px and 1024px layouts. No JavaScript errors, missing images or page overflow in those checks. Physical phones and a full DevTools/GPU trace remain unverified.

## MengTo Skills follow-up - 31 October 2026

Reviewed MengTo/Skills at a45892d2fdadab75b31fb16abecc02f101b31c43. Applied animation-systems, cinematic-gsap-lenis-motion-system and gsap-scrolltrigger-storytelling as supporting implementation/verification guidance. Kept the existing reference lock: one hero-to-project scene, direct scroll mapping, short cover feedback, native touch flow and static reduced motion. Did not adopt the example's slower hover/scrub defaults, new cursors, blurs, visual styles or extra scenes.

Additional viewport checks found the fixed Move a person control overlapping a project caption at 768px. Extended its existing phone placement/hiding rule from 700px to the existing 900px tablet layout boundary. The same button, appearance and pickup/cancel interaction remain.

Verified 375x812, 768x1024, 1199x900, 1200x650 and 1200x651; pinning changes at the intended 1200px/651px boundary, all six projects remain accessible, no horizontal page overflow or JavaScript errors. Tablet control does not overlap captions while traversing the gallery, and pickup/Escape cancellation works. With JavaScript disabled at 1440x900, the name and all six project links remain visible in natural flow. Repeated the existing desktop, phone touch-emulation, keyboard, resize, reverse-scroll and reduced-motion suite. Inspected rendered tablet, short-desktop and no-JavaScript screenshots. Physical devices and other browser engines remain outside these browser checks.

## Modern Pull & peek and cursor attraction - 31 October 2026

Josh approved A (Pull & peek), asking for a more modern card and mouse-attracted people. Kept the orange shelf, six real project covers, cream/green/yellow palette, Anton/Barlow Condensed, original hero, name docking and sideways handoff. Card fronts now have 8px corners, a flatter 3-degree resting perspective and a quieter edge/shadow. Existing project indices move into upright captions. A 46px, 320ms lift (cubic-bezier(.22,1,.36,1)) reveals a short detail sourced from each case study. Six Million uses a quiet 180ms detail fade with no cover lift. Touch gets an explicit 44px Peek inside toggle; case-study links remain one-click links. Keyboard and reduced motion reveal the note instantly. Escape clears peeks. Screen-reader descriptions point to the project detail; decorative arrows remain hidden.

Reserved headroom for lifted covers by slightly tightening the work heading and tuning the shelf position, without touching the oversized hero name. Short desktop stages use slightly shorter covers. Removed the decorative gallery scroll cue and put the crowd pickup control in the free upper-right area so neither overlays captions. Cover opening now lasts 450ms and starts from the actual front-cover geometry; matching Flip identity preserves the transition and Escape cancellation.

Nearby walkers now route toward individually spaced locations around the mouse on the home scene. Initial attention is staggered; destination updates are throttled. They keep obstacle avoidance, personal space, sitting and phone breaks, and stay within 1.15 times their existing walking speed. They stop pursuing on pointer exit, controls, scene departure, pause, keyboard motion pause, reduced motion or during pickup. No custom cursor, sound, particles, renderer or dependency was added.

Skill decisions: Scrollcraft supplied the preserved gallery journey and signature continuity; Genjutsu supplied the approved interaction thesis, restrained memorial fallback and motion/accessibility audit; MengTo supplied physical hover, stable link targets and touch/reduced-motion checks. The existing portfolio stays the visual reference; no unrelated visual system was imported.

Validation: node tests/crowd-pointer.cjs checks approach, moving destinations, speed limits, held-person isolation, release and obstacle avoidance. Browser checks cover attraction/pointer exit/pause, all six peeks, note accessibility state, direct touch links, keyboard focus/Escape, project opening/Back/Escape, reverse scrolling, resizing, dynamic reduced motion and no-JavaScript content. Inspected desktop 1440x900, short desktop 1200x651 and touch-emulated 390x844/768x1024 screenshots. Checked every selected cover against neighbouring captions and stage bounds at 1440x900, 1200x651, 1024x768, 390x844 and 320x700. Boundary checks at 1199px and 1200x650 retain natural flow. No page overflow, unloaded images or JavaScript errors in the passing checks. A heading-spacing issue and caption-grid inheritance issue found in the first render were corrected before delivery.

Genjutsu static review found only the existing project-navigation watchdog in the changed motion files; it is a safety timeout, not an animation loop. New motion uses transform/opacity, with an instant clip fallback. Physical-device frame timing, other browser engines and a full audit of unchanged case studies/playground remain unverified.

## 27 December: readability and personal presence
Feedback from Josh's portfolio review prioritised mobile typography and spacing, fewer competing actions, and more personal case studies. Keep the orange/cream poster, moving characters and editorial work index. The hero uses Josh's existing public GitHub profile portrait (https://github.com/JoshJoseph0.png), not an AI-generated portrait. On smaller screens, normal scrolling allows the content to breathe rather than forcing it into a fixed animation panel. Desktop retains the horizontal reveal. Case study copy is shorter and first-person, using existing documented work; actual artifacts and AI/prototype provenance remain. Primary actions are filled, supporting links are understated. The page outline is collapsed by default.

## Uni With Autism: retrospective design concept, 27 December
Original Wix screenshots remain in a clearly marked disclosure, and the original site remains linked. The new prototype uses a restrained evolution of the old green/periwinkle palette, a cream reading surface, bold Space typography, a stepped modular mark and route illustration (choose / prepare / arrive). It is AI-assisted, made for the portfolio after the sale, not a UNiDAYS commission, and has not been user-tested. Its guides retain the original task-based structure; its checklist saves only completion flags locally. References: AI UX Playground WCAG Accessibility (native controls, labels, contrast, keyboard focus) and Spacing Audit (consistent groups and negative space); GOV.UK complete multiple tasks pattern (plain task labels and clear completion). Refero style research was unavailable due to subscription status.

### 28 December — project curation and outcome-first writing
- The user's portfolio-review feedback sets the content hierarchy: four main projects in this order (Uni With Autism, George, Virgin Money / Nationwide, CRFT). The remaining eight case studies sit in a compact More Projects list in the Playground, with all original URLs and anchors preserved.
- Existing reference lock: preserve the hero, animated people, orange/cream palette, display type, existing row grammar and accessible interaction. No new visual language or decorative UI. Adapt the case-study evidence to each project, not the other way around.
- Lead with actual outcomes and contributions; separate the historical site sale and original visuals from the retrospective AI-assisted redesign, actual museum prototype from future visitor testing, team app launch from early concept screens, and CRFT concept deliverables from a real venue launch.
- User-approved feedback is the source of this direction. Keep the eight-project archive compact and the main work list short, with one link to the other projects. The full experiment archive remains intact.

### 28 December — visual evidence, previews and venue correction
- User confirmed the Bristol venue was real; CRFT copy no longer calls the venue fictional. The design work is described as a concept, not a commissioned/live brand without further evidence.
- Real project artefacts now sit inside the four featured ruled rows: original Wix homepage, George browser screenshot and line artwork, bank early screen exports, CRFT original poster and Figma hero. User feedback about seeing before clicking is the direct reference. Keep evidence labels only where needed for provenance.
- Original Uni site and AI-assisted later concept are visible together. Silent video previews are derived from actual browser-rendered states (checklist, sample halftone and print mask), not synthetic footage. Afterlight uses its existing Figma concept walkthrough. No actual camera footage, no new user testing or claimed deployment.
- Autoplay only once in view, with reduced-motion and saving-data opt-outs, native controls, and pause off-screen. Existing visual identity, hero animation, archived case studies and all original URLs retained.

### 28 December — action audit
- Keep actions only when they navigate to a distinct destination, give control of an interaction, recover from a mistake, reveal genuinely optional evidence, or support accessibility. The homepage has one lead action, the project list remains text-led, and repeated links/large calls to action have been reduced. Keep contextual back navigation, contact, CV, keyboard access and playable controls.
- Each of the twelve case studies has a concise footer, at most one primary destination (with original/new concept links where materially different), and only two long-case contents menus. Remove duplicate jumps, generic source links and unrelated next-project links. The featured sequence remains navigable. Actual evidence images can open for inspection.
- Keep the full 121-experiment Playground and archive navigation, with one motion control covering all archive experiment groups, accessible controls, search and conditional clear/reset, and a single code-view action per early experiment. Remove six no-op or unnecessary regeneration/reset actions on static sketches and 40 duplicate self-links. Preserve deep links, genuine prototype controls and memorial navigation/sources.
- Local QA: 307 internal href paths inspected with no missing files; 21 pages tested at 390 and 1440px, all 120 non-camera archive studies present; 44 remaining regeneration buttons verified to visibly change the canvas, motion control, search, filtering, code dialog and checklist verified. Original playable memorial's distinct return, zoom, widest view and source controls are retained.

### 2026-12-30 — palette and project index
- Design reference (Dribbble image supplied by Josh): measured mint #6AFFAF, yellow #EAFF4D, violet #C175FF, white and near-black. Mint is the opening field, white the case/main reading surfaces and project index, yellow the playground cover and primary action, violet a small signature accent. Dark derived violet/green inks retain contrast on white. Project artwork and the two named experimental worlds retain their native visual identities.
- Second supplied reference: numbered editorial rows with a left corner index, concise title/detail and right-facing project pointer. Preserve the four featured cases and paths, title transition, people canvas, scrolling and responsive rules. No new redundant buttons or visual labels.
- Influences: AI UX Playground Extract Taste (measure the actual pixels and use role-based tokens rather than copy the composition); WCAG Accessibility (contrast, focus states, and responsive testing). No reference imagery copied into production.

### Studio hero direction — 30 December 2026
The second reference's composition is for the hero, not a new project list. Keep the mint/acid yellow/violet palette; an open living poster on the left and a deliberately structured editorial right column. Three numbered, meaningful case links (UNiDAYS, George and Virgin Money) and the separate YouTube audience result let visitors understand Josh's breadth immediately. Use Josh's actual portrait rather than stock/AI imagery. Draw original SVG waves, a star and loop as noninteractive background details in unoccupied space; the people stay in the existing shared scene.

Compared Anton, Big Shoulders, Anybody, League Gothic and Six Caps as rendered name specimens. Chose the OFL Anybody variable face at a custom narrow width and lighter weight (rather than a generic heavy headline), preserving a consistent axis setting from title to nav ghost. The font is self-hosted with its license and Latin subset. The hover weight change does not replace interaction or navigation. Reference influences: [foundry specimen](https://etceteratype.co/pages/anybody); [NN/g UX portfolio research](https://www.nngroup.com/articles/ux-design-portfolios/) supports showing concrete outcomes and personal contribution promptly; AI UX Playground [Better Layout](https://aiuxplayground.com/skills/better-layout/) (clear actionable ordering, responsive recomposition), [Frontend Design](https://aiuxplayground.com/skills/frontend-design) (one distinct visual signature), and [Design Motion Principles](https://aiuxplayground.com/skills/design-motion-principles) (retain meaningful motion, defer unnecessary animation). Adapted grid and decorations without cloning either reference. Refero subscription unavailable; used supplied references and live public research.

## 30 December — pinboard, typography and interaction refinement
Josh rejected the variable-weight hover, redundant Explore my work CTA, purple marker and full-page intertitles. Preserve the walkers, green squiggle and immediate evidence. Original studio condensed display is a locally subset, 70%-width derivative of open-source Teko Bold (SIL OFL, renamed family; see assets/teko-OFL.txt). Fixed letter hitboxes and independently translated glyphs prevent reflow and hover flicker; fast depression, overshooting return, pointer fine only and reduced-motion support. The name keeps its intact-word docking transition. Rose #F6BDD7 is a softer spring-green complement; pink field, mint nav, black text, white/yellow/mint notes. Actual case links and outcomes on four tilted pinned notes, eight more notes in the continuation. Polaroids use a Pexels stock music photo and credited existing Bath photo, not claims of personal attendance. No cloned artwork or Dribbble assets.
References (principles only):
- https://dribbble.com/shots/27933189-Detective-Board-an-interactive-noir-portfolio — paper, layering and scroll-as-discovery, not noir styling.
- https://dribbble.com/shots/26765385-Scattered-Polaroid-Grid-Component-On-Wix-Studio — asymmetrical photo frames and caption hierarchy.
- https://dribbble.com/shots/27420712-SIENA-Y2K-inspired-Readymag-Portfolio-Template — collage contrast with bold type.
- https://dribbble.com/shots/27198161-Push-kinetic-typography — physicality in type; independent glyph movement, not copied animation.
- https://dribbble.com/shots/26027784-Micro-Interactions-Hub-Motion-Design-Study — purposeful feedback and clear controls.
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function/cubic-bezier — transform-only spring-like response; fixed hover hit area.
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion — static glyphs and native scrolling.
- https://assets.interaction-design.org/literature/topics/complementary-colors — spring green and rose, unequal areas for balance.

## 30 December — physical roll-down boards
Josh changed direction: giant name only, no navbar or walking people, bouncier independent letter animation; pull a cord or scroll to lower two physical corkboards. Stop after getting that structure right. Retain all case-study URLs and the full 121-experiment archive. The first board uses Josh's portrait, design-first introduction, contact/CV, four principal outcome-led case notes, actual project prints, credited music/Bath photographs, and small stickers. The second board links to the five existing experiment collections and all 121 items, plus the eight other case-study links. No new claims or experimental work invented.
- Real CC0 cork texture: https://ambientcg.com/view?id=Cork001 (asset credit under assets/studio/credits.txt). Wood frame, pins, paper, rope, knob, and small illustration are code-native CSS/SVG.
- Patrick Hand locally hosted under SIL OFL for handwritten paper labels. Existing Studio Condensed font for hero and project titles.
- Desktop native scroll drives two downward overlays, with a quiet reading interval between. Pointer-captured pull cord, click/keyboard alternative. Mobile and reduced-motion fall back to native document flow with working pull controls rather than scroll trapping. Moving items uses stable pointer capture, clamped positions, keyboard arrow nudges, reset; project clicks remain distinct from dragging.
- Reference: https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events and https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture — gesture parity and stable drag tracking. No copied reference artwork.

## 30 December — living studio revision
- User asked for a truly centered name at fresh load, rope sway, less pristine board, slim edge, physical overlay rather than page movement, 10+ experiments, pins that lift and reinsert, distinct negative-space letter reactions. New fixed viewport and stationary rails; only each cork panel translates, with a 620ms controlled pull motion. Inner cork content remains scrollable on compact displays, and reduced motion remains normal document flow. Fresh unfragmented load/reload goes to name, explicit case return anchors work.
- Each of eleven letters triggers its own original SVG sketch: coil, orbital spots, ink waves, tile grid, folding ribbon, vinyl record, halftone dots, editorial bars, folding poster, hinge, stamp. Pointer hover and touch tap, no characters/walkers.
- Ten actual screenshots from the existing running archive are linked individually, with full archive/study/early interaction shortcuts. All twelve original case-study destinations retained.
- Raised pin head, stem and shaft use CSS perspective, separate z layers, lifted/rotated hover and staged insertion on release; keyboard movement and reduced motion remain available.
- Research: https://www.cctn.com/en-ca/products/vertical-sliding-boards and https://claridgeproducts.com/product/vertical-sliding-system/ — counterbalanced tracks, stationary guides and narrow metal edge; https://dribbble.com/shots/26181992-Interactive-Letter-Flow-Animation and https://dribbble.com/shots/27208385-TYPORIUM-Kinetic-typography — independent letter response and spatial motion; https://dribbble.com/shots/27077274-Sticky-Notes-App-SayIt-Wiki — tactile direct manipulation; https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration — manual fresh-load restoration; https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style and https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/transform-function/translateZ — modeled pin depth; https://web.dev/articles/animations-guide and https://web.dev/learn/accessibility/motion — transform-based motion, reduced motion. No copied artwork.

## 30 December — orange, personal working board
Restored the original portfolio colour (#ff5c1b in portfolio-v2.css), including the case/experiment reading chrome, while preserving the colours of actual project evidence. Replaced both chapter-toggle pull buttons with one native vertical range control: ball position tracks actual document progress, drag/click/keyboard scrub continuously in both directions without snapping. Removed stationary guide rails entirely. Freeform square sticky notes are staggered around the portrait, personal film-style photographs and seven immovable hand-drawn stickers (sun, moon, planet, record, bolt, code, flower); on compact screens the same cards recompose into a readable gallery. The sourced Queen concert photo, Bath Spa Newton Park campus, and Big Ben are authentic public photographs, credited and treated via CSS as aged prints, not described as Josh's own photos. Eleven new SVG vignettes draw on Josh's work and interests: jack-in-box idea, Queen-inspired vinyl/crown, film editing, instant camera, London bus, space, creative code, museum ticket, real pinboard, moving print, starburst. No audio, no copied album art, and no walking people.

## 30 December — demolition and the tiny repair crew
Josh asked for the centered name to compress and shatter when moving toward the first board, remain broken when returning, and invite a deliberate rebuild. The document scroll remains continuous; first-board motion is delayed through the early squash/burst, then moves down over the hero as before. Canvas fragments are sampled from the actual local Studio display font with alpha-masked tiles; each broken tile belongs to the name rather than being an unrelated particle. The persistent debris is gathered in irregular piles by the previous portfolio's original articulated little walkers. Each worker walks to an assigned pile, crouches, carries its real group of particles and places each fragment back at the glyph's original coordinates, starting from the base. They wave and leave after restoring the title. No characters remain on the normal hero or boards. Rebuild pauses offscreen and reduced-motion mode keeps the normal readable title. Prior wooden pull visual is restored on the stable, continuously synced native slider; visual rope sway does not change the hit area.

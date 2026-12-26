# Scrollcraft refinement — 30 October 2026

Audience: employers and collaborators exploring Josh's interaction design and creative computing work. Main action: open a case study, then download a CV or get in touch.

Josh delegated scrolling, motion and visual presentation improvements. Preserve all project content, the existing side-scroll, name docking, walking people, cover tilts and cream/orange/green/yellow identity. The existing site is the direct-build visual target; its DESIGN-NOTES.md records the explicit preference for this choreography.

Experience: a playful personal introduction becomes a shelf of real projects, followed by a calm account of the practice and an easy invitation to talk.

## Journey and feeling curve

| Beat | Feeling / cause | Device | Fallback |
| --- | --- | --- | --- |
| Introduction | Curiosity: oversized name and tiny inhabitants | Live canvas | Existing pause control and static motion preference |
| Work reveal | Delight: name docks while orange becomes the gallery | Existing pinned sideways reveal, one scrub | Native vertical flow on smaller screens or reduced motion |
| Projects | Confidence: six named projects with real evidence | Cover depth on hover | Stable links for touch and keyboard |
| About and CVs | Clarity: quieter text and clear next actions | Natural flow, restrained one-time heading reveal | Content visible without animation |
| Playground | Playfulness: invitation to hands-on experiments | Existing arrow response | Ordinary link |
| Contact | Resolve: direct email, copy action and CVs | Still closing composition | Native links |

## Reference lock and decisions

Grammar: gallery. Signature: the existing inhabitants share a floor as the name docks and the orange disc becomes the project surface. This is a refinement, not a new template; retain its fingerprint.

Primary reference: the current public portfolio and repository design notes. Secondary guidance: Scrollcraft's feel, uniqueness, taste and verify references from its upstream repository. Refero style search was attempted but returned NO_SUBSCRIPTION; no subscription or paid assets were purchased.

Keep Anton display and Barlow Condensed text, ink on paper, orange gallery, green/yellow hero accents and individual project-cover colours. Add an explicit practice description and work link; keep moving artwork behind live controls. Give smaller laptops a readable three-column gallery in natural flow. Keep the original desktop side-scroll above that breakpoint. Make in-page keyboard destinations receive focus, and keep the hero home link focusable even before docking. Add a quiet reading line to orient the longer vertical route.

Do not introduce video, new claims, stock imagery, extra scroll scenes, a second smoothing engine or a replacement renderer. The existing GSAP system already implements the signature, so another engine would compete with it.

## Motion continuity pass - 31 October 2026

Keep the existing reference lock and six-project journey. Changes serve continuity and feedback: align the second name line with the header as it docks; reduce wheel lag and cover response time; immediately clear cover offsets for keyboard or motion-preference changes; suspend smoothing in hidden tabs and reconcile pointer capability changes. Keep native touch scrolling and the existing static reduced-motion route. No new renderer, assets, effects or design tokens.

The requested threejs-animation plugin was checked in the available tools, local plugin cache and plugin search; no matching plugin was available. Continue with the established GSAP system within Josh's authorised animation scope.

## Approved project selection revision - 31 October 2026

Josh chose A (Pull & peek), asking for a more modern card and people attracted to the mouse. Keep the established orange shelf, tilted covers, two fonts, six projects, name docking and horizontal handoff. Refine the card to an 8px edge, flatter perspective and a quieter shadow; move the existing index into the caption. A 320ms cover lift reveals a concise project note. Keep ordinary one-click case-study links, add an explicit touch peek control, support keyboard focus and static reduced motion. Six Million gets a quiet detail fade instead of a playful lift. Reserve space above the covers so the interaction never collides with the heading.

The existing crowd will gently route nearby walkers toward individually spaced points around the mouse, respecting obstacles, personal space, sitting, phone breaks and pickup. Stop attracting when the pointer leaves, enters a control, the scene scrolls away, motion is paused, or reduced motion is enabled. No new libraries, cursor replacement, confetti or sound.

## Portfolio refinement — 26 December 2026
The homepage is a bold typographic introduction to visual design and creative technology, followed by a compact project index and a Design / Build / Learn to Playground journey. Keep the original warm paper, orange, acidic yellow, geometric shapes and typography. A two-word hero name docks into a single navigation line as the page scrolls; project links share their title into the case-study heading with a simple fallback. Case studies centre on real design decisions, original work-in-progress evidence, and clear project ownership. The current CV and GitHub are next to the about statement. Desktop uses a horizontal transition from About into the playground, mobile remains a native vertical flow. Guidelines: purposeful motion, keyboard navigation, responsive tap targets and reduced motion. Visual QA: 1440×900, 1280×720, 390×844, 320×740 and reduced motion.

### Hero follow-up
Josh prefers a bigger, asymmetric wordmark: JOSH on the left with the description beside it, JOSEPH on the right with actions to its left. Remove decorative interpunct metadata; preserve useful case-study facts as ordinary text. Keep the two words intact and separated during the scroll. Once they dock into the navigation, their large originals must remain hidden until scrolling back to the top. Give the WHAT IF? panel's closing line generous clearance. Ease the lateral track without replacing native wheel, touch, reduced-motion or keyboard behaviour.

### Opening scene and scroll
Reintroduced the original walking, sitting, and phone-checking people as a persistent scene, with no pickup interaction. The wordmark docks first, then the camera slides into the orange MY PROJECTS title screen; the next scroll resumes vertically into the project list. The original people have a pause control, remain visible through the lateral opening, and respect reduced motion. Fine-pointer wheel scrolling uses the project's existing Lenis library, with native touch, keyboard and reduced motion and no interception of form controls or dialogs.

### Swiss industrial print refinement
Adapted Josh's supplied prompt as editorial art direction rather than a redesign. Preserve the chosen warm paper, orange, olive and yellow palette, asymmetric hero, animated people, project reveal, and the individual playground worlds. Technical monospace is reserved for existing navigation, labels and metadata; the core titles remain Anton and the reading copy remains Space Grotesk. Print-size grain and halftone accents are confined to the page's decorative substrates, with fine registration lines and more deliberate grid dividers. No added fictional telemetry, redundant labels, red palette, CRT treatment, or changes to the motion logic.

### Playground expansion
Added 30 interactive studies in three chapters (type/composition, tactile feedback, spatial systems), plus the original p5.js halftone camera idea recovered from Josh's earlier p5.js grid-dots conversation. The original 40 small controls now sit at the end with their early-career context. The camera is opt-in and local; it does not request microphone access and stops when the page is hidden or the visitor leaves the camera section.

Reference lock: Josh’s existing Swiss-industrial print identity is the dominant visual source (paper/orange/ink, square modular grid, bold Anton). Harsh’s Swiss Style Portfolio Interface (https://dribbble.com/shots/27346810-Swiss-Style-Portfolio-Interface) informs high-contrast hierarchy and modular rules; Juan C. Fresno’s interactive design work (https://dribbble.com/JuanCFresno/shots), particularly playful dividers and elastic lines, motivates tactile experiments rather than decorative hover. AI UX Playground Design Motion Principles (https://aiuxplayground.com/skills/design-motion-principles) and Make Interfaces Feel Better (https://aiuxplayground.com/skills/make-interfaces-feel-better) guide distinct purposeful, interruptible transitions, focus states and reduced motion. Every new demo uses local original code, with no copied reference artwork.

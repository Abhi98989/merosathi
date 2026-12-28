---
name: premium-web-animation
description: >
  Design, implement, review, and optimize premium, accessible,
  performance-conscious animations and micro-interactions across
  Mero Digital Sathi. Covers editorial page transitions, article
  navigation, image galleries, search, category filtering, weather,
  Nepali Patro, admin CMS interactions, loading states, dialogs,
  drawers, and responsive navigation. Use whenever creating,
  redesigning, reviewing, or optimizing web animations.
---

# Mero Digital Sathi — Premium Web Animation Skill

## 1. Purpose

Create a cohesive, premium, responsive motion experience across Mero Digital Sathi.

Mero Digital Sathi is a bilingual Nepali and English digital information
platform. Its motion language must support content discovery, reading,
navigation, and interaction without distracting users from information.

Animations must feel:
- Natural.
- Subtle.
- Fast.
- Purposeful.
- Professional.
- Consistent with the brand.
- Accessible across devices.

The target quality is polished and refined, not flashy, childish,
excessively animated, or slow.

Preserve the existing brand identity, minimalist design system,
application architecture, routes, backend integrations, and functionality.

This skill governs motion and interaction behavior, not the overall
visual design or application architecture.

## 2. Core principles

1. Purpose before decoration. Every animation must communicate hierarchy,
   continuity, feedback, state, or spatial relationships.
2. Responsiveness first. User input must never wait for an animation to
   finish.
3. Consistent motion language. Reuse shared durations, easing curves,
   and animation patterns.
4. Performance first. Prefer transform and opacity.
5. Accessible by default. Respect prefers-reduced-motion and keyboard
   accessibility.
6. Responsive by design. Support desktop, tablet, mobile, touch, and
   different viewport sizes.
7. Interruptible and resilient. Rapid interactions, route changes,
   missing images, and component unmounting must not break the interface.
8. Frequency-based restraint. Frequently used interactions must remain
   particularly subtle and fast.
9. Content-first motion. Never hide important information behind an
   animation or delay article access for visual effects.

## 3. Mandatory project inspection

Before writing code:

- Identify the framework, language, build system, and package manager.
- Inspect the existing router and page transition implementation.
- Inspect shared components and design tokens.
- Inspect the header, navigation, search, and language switcher.
- Inspect article cards and article detail pages.
- Inspect category navigation and filters.
- Inspect weather and Nepali Patro components.
- Inspect admin dashboard, forms, dialogs, and notifications.
- Identify existing animation libraries.
- Inspect server-rendering and hydration boundaries.
- Identify existing tests, lint, type-check, and build commands.

Reuse existing dependencies where appropriate.

Do not introduce a second animation library without a concrete
technical reason.

Do not assume a particular framework or router.

## 4. Motion system and tokens

Create or extend a centralized motion system.

Suggested starting tokens:

```css
:root {
  --motion-instant: 90ms;
  --motion-fast: 140ms;
  --motion-base: 200ms;
  --motion-slow: 280ms;

  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);

  --motion-distance-sm: 4px;
  --motion-distance-md: 8px;
}
```

### Recommended durations

| Interaction | Duration |
|---|---:|
| Icon feedback | 90–140ms |
| Button feedback | 100–160ms |
| Hover and focus | 120–180ms |
| Small dropdown | 140–200ms |
| Search expansion | 160–220ms |
| Accordion | 180–240ms |
| Drawer and modal | 200–280ms |
| Page transition | 180–260ms |
| Image transition | 180–280ms |
| Content reveal | 200–300ms |
| Success feedback | 250–400ms |

These are starting points, not mandatory values.

Use a small collection of named presets.

Avoid arbitrary animation durations throughout individual components.

## 5. Brand and visual consistency

All animations must respect the Mero Digital Sathi visual identity.

Brand colors:
- Primary: Logo-derived blue.
- Accent: Logo-derived yellow.
- Background: White and neutral surfaces.
- Text: Deep navy and neutral shades.

Rules:

- Do not introduce glowing blue effects.
- Do not use yellow flashing animations.
- Avoid colored shadows.
- Avoid animated gradients.
- Avoid glassmorphism and blur-based transitions.
- Do not add decorative particle effects.
- Avoid excessive scaling.
- Do not animate typography unnecessarily.

Motion should complement the minimalist editorial design system.

## 6. Motion psychology and interaction rules

### Responsiveness

- Acknowledge clicks and taps immediately.
- Keep ordinary transitions within approximately 120–280ms.
- Do not block article navigation or search results.
- Update application state independently of visual animation.

### Frequency of use

The more frequently an interaction is used, the quieter its animation should be.

Examples:

- Scrolling: no decorative animation.
- Typing: no character-by-character decorative effects.
- Search suggestions: quick and subtle.
- Category selection: minimal indicator transition.
- Article navigation: restrained transition.
- Important publishing confirmation: slightly more noticeable feedback.

### Progressive disclosure

Use motion to communicate relationships when:
- Opening navigation menus.
- Expanding filters.
- Revealing search suggestions.
- Opening article actions.
- Displaying additional information.

Do not animate every section or element just because it is visible.

## 7. Targeted animation catalog

Every pattern is optional and must be applied only where useful.

| Pattern | Use only here | Avoid here |
|---|---|---|
| Subtle page transition | Public article and category navigation | Every small interaction |
| Image reveal | Featured editorial photography | Every thumbnail |
| Image gallery transition | Article galleries | Static images |
| Search expansion | Compact header search | Full-page search |
| Gliding indicator | Category tabs and calendar navigation | Main page navigation |
| Menu from trigger | Dropdowns and article action menus | Full-page dialogs |
| Skeleton handoff | Genuine asynchronous content loading | Cached content |
| Button-to-progress | Form submissions and publishing | Instant toggles |
| Accordion reveal | FAQ and collapsible information | Every text section |
| Toast transition | Success and error feedback | Persistent notifications |
| Scroll reveal | Selected important editorial sections | Every article card |
| Number transition | Weather or meaningful dashboard updates | Every numerical value |
| Shared image transition | Matched article card-to-detail imagery | Unmatched images |

Never implement every pattern across the website.

## 8. Page and route transitions

Create restrained page transitions that maintain navigation continuity.

Requirements:

- Use the existing router's supported transition mechanism.
- Prefer subtle opacity and small directional movement.
- Avoid full-screen animation sequences.
- Avoid white flashes or blank loading screens.
- Prevent duplicated pages during navigation.
- Support browser back and forward.
- Support direct URL loading and refresh.
- Preserve expected scroll behavior.
- Avoid delaying navigation for decorative transitions.
- Support reduced motion.

Article navigation may use a subtle transition between the selected
article card and the article detail page when the source and destination
can be matched reliably.

Do not force shared-element transitions where they create layout shifts
or unreliable behavior.

## 9. Header and navigation interactions

### Header

- Keep header interactions immediate.
- Use subtle sticky-header state changes.
- Avoid large header transformations while scrolling.
- Keep logo position stable.
- Avoid excessive opacity changes.

### Navigation

- Use a restrained active indicator.
- Animate underline or background changes subtly.
- Do not animate the entire navigation container.
- Ensure mobile navigation remains touch-friendly.

### Mobile navigation drawer

- Use a short slide and opacity transition.
- Keep close controls responsive.
- Manage focus and background scrolling.
- Handle Escape and browser back behavior where appropriate.
- Avoid unnecessary bouncing or elastic movement.

## 10. Search interactions

Search is an important content-discovery feature.

Implement:

- Smooth compact-search expansion where appropriate.
- Subtle suggestion-panel entrance.
- Clear keyboard navigation.
- Fast focus feedback.
- Immediate input response.
- Debounced requests only where appropriate.
- Proper loading and empty states.
- Smooth transition to search results.

Do not animate every search result individually.

Do not delay results until an entrance animation finishes.

Support Nepali and English search input without breaking typing,
selection, or IME composition behavior.

## 11. Editorial content and article interactions

### Article cards

- Use subtle hover feedback on devices that support hover.
- A small image zoom may be used selectively.
- Keep headlines stable and readable.
- Avoid card jumping or large lift effects.
- Never make the click target move while users interact with it.

### Article detail pages

- Use restrained page transitions.
- Preserve readable article content.
- Keep images stable while loading.
- Use smooth but minimal transitions for article galleries.
- Animate expandable article information only when useful.
- Avoid animating entire paragraphs or headings.

### Image galleries

- Use smooth transitions between images.
- Support swipe gestures on mobile.
- Provide keyboard-accessible navigation.
- Avoid excessive scaling or perspective.
- Handle missing and slow-loading images.
- Prevent layout shifts between different image sizes.

## 12. Category navigation and filters

- Use subtle active-indicator movement.
- Keep category switching responsive.
- Show loading feedback only when content actually loads asynchronously.
- Preserve selected filters when appropriate.
- Animate filter expansion and collapse carefully.
- Avoid staggered loading delays across long article lists.
- Do not block article access while filters animate.

## 13. Weather interactions

Weather information should remain practical and easy to understand.

Use motion only for meaningful updates:

- District selector opening.
- District selection.
- Weather content replacement.
- Loading and error states.
- Compact temperature updates.

Rules:

- Do not animate every weather icon continuously.
- Avoid spinning suns, clouds, or decorative weather effects.
- Do not create fake live-weather animation.
- Use subtle crossfades when switching district data.
- Prevent stale content from appearing as current data.
- Keep cached and live information clearly distinguishable.

## 14. Nepali Patro interactions

Use restrained motion for:

- Month navigation.
- Date selection.
- Festival detail expansion.
- Calendar view switching.
- Selected-date indicators.

Requirements:

- Keep date selection immediate.
- Do not delay calendar interaction.
- Avoid animated movement across every calendar cell.
- Preserve the selected date during transitions.
- Support keyboard and touch interaction.
- Respect Nepali text rendering and layout stability.

## 15. Admin CMS interactions

The admin interface requires efficient operational feedback rather than expressive animation.

### Dashboard

- Use subtle KPI value transitions only when data changes meaningfully.
- Avoid continuous metric animations.
- Keep charts visually stable.
- Avoid animated chart effects that interfere with reading values.

### Article editor

- Provide immediate button feedback.
- Use clear saving and publishing states.
- Show concise success and error notifications.
- Avoid unnecessary editor transitions.
- Preserve text, cursor position, and selection during updates.

### Publishing workflow

For asynchronous publishing actions:

1. Acknowledge the action immediately.
2. Show a compact progress state.
3. Prevent unintended duplicate submissions.
4. Show success only after the server confirms completion.
5. Display useful errors if the operation fails.

Never simulate a successful save before receiving confirmation.

### Tables and filters

- Keep sorting and filtering immediate.
- Use subtle selection feedback.
- Avoid animating entire table layouts unnecessarily.
- Keep pagination transitions short.
- Do not delay access to table data.

## 16. Dialogs, drawers, menus, and toasts

### Dialogs

- Use opacity and restrained scale or translation.
- Animate the backdrop separately.
- Maintain focus management.
- Support Escape where appropriate.
- Restore focus after closing.
- Handle rapid open/close interactions.

### Drawers

- Use short directional transitions.
- Avoid elastic overshoot.
- Support mobile viewport constraints.
- Ensure content remains accessible.

### Menus

- Animate from their trigger where practical.
- Keep menu placement stable.
- Avoid clipping and stacking issues.
- Preserve keyboard navigation.

### Toasts

- Use consistent entrance and exit transitions.
- Keep notifications readable.
- Avoid stacking unlimited duplicate messages.
- Ensure errors remain visible long enough.
- Provide screen-reader announcements.

## 17. Loading states and skeletons

Use skeletons only when content is genuinely loading.

Requirements:

- Match skeleton geometry to actual content.
- Keep skeletons neutral.
- Avoid colored shimmer effects.
- Avoid excessive shimmer brightness.
- Crossfade into loaded content when appropriate.
- Avoid skeletons for instantly available local data.
- Prevent layout shifts.

For reduced-motion users, provide static skeletons or simple opacity
transitions.

## 18. Scroll-triggered reveals

Use scroll reveals sparingly.

Suitable cases:

- Important featured editorial sections.
- Selected visual storytelling sections.
- Meaningful content introductions.

Rules:

- Prefer one-time reveal behavior.
- Keep translation distances small.
- Avoid long stagger sequences.
- Do not hide important content until it enters the viewport.
- Ensure content remains visible when JavaScript or observers fail.
- Avoid animating every article card.
- Respect reduced-motion preferences.

Content must remain accessible and readable without animation.

## 19. Accessibility requirements

- Respect prefers-reduced-motion.
- Replace large movement with immediate state changes or subtle opacity.
- Preserve keyboard navigation.
- Maintain visible focus indicators.
- Do not communicate status through animation alone.
- Never hide essential content until an animation completes.
- Avoid flashing and rapid pulsing.
- Support screen readers.
- Ensure touch interactions work without hover.
- Avoid animation that causes vestibular discomfort.

Example:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Ensure essential functionality and state feedback remain available
when motion is reduced.

## 20. Performance requirements

- Prefer transform and opacity.
- Avoid repeated layout measurements.
- Avoid animating width, height, margin, and positional layout properties
  unnecessarily.
- Avoid large animated shadows and filters.
- Use requestAnimationFrame only when necessary.
- Clean up observers, listeners, timers, and animation instances.
- Avoid unnecessary animation dependencies.
- Use will-change sparingly.
- Avoid layout shifts.
- Avoid continuous animation on mobile.
- Test on lower-powered devices.

Keep transient animation state separate from business logic.

## 21. Architecture and code quality

- Centralize motion tokens.
- Create reusable animation utilities where useful.
- Follow the project's existing framework conventions.
- Avoid unnecessary DOM manipulation.
- Avoid broad global selectors.
- Avoid duplicated animation implementations.
- Preserve existing APIs and backend functionality.
- Preserve application routing.
- Keep TypeScript strict where applicable.
- Avoid introducing dependencies for simple CSS transitions.

Animation must never control whether a business operation succeeds.

## 22. Implementation workflow

### Phase 1 — Audit

Inspect:
- Routes and navigation.
- Article cards and detail pages.
- Header and search.
- Category filters.
- Image galleries.
- Weather and calendar.
- Admin CMS.
- Existing animation dependencies.
- Accessibility and performance constraints.

Report the planned motion improvements.

### Phase 2 — Foundation

- Establish shared motion tokens.
- Create reusable transition patterns.
- Implement reduced-motion handling.
- Establish consistent overlay behavior.
- Confirm that existing layouts remain unchanged.

### Phase 3 — Core interactions

Implement in this order:

1. Button and control feedback.
2. Header and navigation interactions.
3. Search expansion and suggestions.
4. Article card and image interactions.
5. Page and route transitions.
6. Category and filter interactions.
7. Dialogs, drawers, menus, and toasts.
8. Weather and calendar transitions.
9. Admin CMS feedback.
10. Selective scroll reveals.

### Phase 4 — Validation

Test:

- Desktop mouse interactions.
- Keyboard navigation.
- Mobile touch interactions.
- Direct route loading.
- Browser back and forward.
- Rapid repeated clicks.
- Search typing and suggestions.
- Nepali text input.
- Image loading failures.
- Dialog open and close.
- Weather district switching.
- Calendar month navigation.
- Article publishing success and failure.
- Reduced-motion mode.
- Responsive viewport changes.
- Component unmounting during animation.

Run existing lint, type-check, tests, and production build.

Report completed work, modified files, test results, and known limitations.

## 23. Acceptance criteria

The implementation is complete only when:

- The website has one consistent motion language.
- Navigation remains fast and reliable.
- Article interactions feel natural.
- Search and filters remain responsive.
- Image transitions do not create layout shifts.
- Weather and calendar interactions provide clear feedback.
- CMS actions reflect actual server responses.
- Modals and drawers behave correctly.
- Mobile and desktop experiences remain usable.
- Reduced-motion support works.
- No avoidable performance regressions are introduced.
- Existing business logic and routes remain intact.

## 24. Final agent behavior rules

- Inspect before editing.
- Never assume the framework or file structure.
- Do not introduce e-commerce-specific animations such as product-to-cart
  flights or wishlist liquid hearts.
- Do not animate everything.
- Do not use animation to compensate for weak UI design.
- Do not sacrifice reading experience for visual effects.
- Do not claim completion without implementation and testing.
- Prefer a few polished interactions over many inconsistent effects.

**Final principle: Motion should make Mero Digital Sathi feel responsive and refined, never animated for the sake of animation.**
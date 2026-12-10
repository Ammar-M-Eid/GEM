# Research Notes: Museum UX and Indoor Wayfinding

**Status:** complete
**Depth:** Quick

## Plan

- **Question:** What reusable, evidence-based practices help design inclusive museum visitor journeys and practical indoor wayfinding?
- **Scope:** Museum visitor UX, accessibility, maps, route graphs, positioning and navigation reliability; excludes live venue auditing and app implementation.
- **Audience:** Replit Agent sessions designing museum, gallery, cultural-site and indoor-navigation experiences.
- **Deliverable:** Source-backed skill instructions and a concise research brief with tradeoffs, venue research steps and a prototype checklist.

## Focus Areas

| # | Area | Status | Sources |
|---|---|---|---|
| 1 | Museum visitor UX and orientation | done | 6 |
| 2 | Accessibility and inclusive wayfinding | done | 8 |
| 3 | Indoor maps, routing and positioning | done | 9 |

## Coverage Checklist

- [x] How should a museum flow reduce orientation and planning burden while preserving visitor choice? Visitor paths depend on venue layout, exhibits and personal agendas; provide clear entry points, landmarks, and optional routes rather than assuming one ideal path [@museum-path-choice-review] [@museum-agency-framework].
- [x] How can discovery and itinerary personalization avoid making the visit feel over-prescribed? Make themes and curated suggestions optional, keep the visitor in control, and test personalisation rather than treating it as universally beneficial [@museum-agency-framework] [@museum-mobile-guide-personas] [@musa-museum-indoor-guide].
- [x] What accessibility needs must be reflected in museum maps and routes? Show step-free/accessible route facts only when verified, provide sensory information and map alternatives, support assistive technology, and test with disabled visitors [@smithsonian-exhibition-accessibility] [@historic-england-sensory-map] [@minnesota-accessible-web-maps] [@wcag-22].
- [x] What is the difference between a floor-plan image, map data, route graph, indoor positioning and turn-by-turn navigation? They are separate layers: geometry, semantic spaces/topology, route network, estimated location, and route instructions; IndoorGML models indoor spaces and navigation relationships, not a finished venue dataset [@ogc-indoorgml-2] [@esri-indoor-network] [@w3c-coga-indoor-wayfinding].
- [x] Which positioning and mapping approaches fit a prototype versus a maintained venue system? Prototype with supplied map, verified labels and hand-authored routes; add live positioning only after a site survey and device validation [@ogc-indoorgml-2] [@musa-museum-indoor-guide] [@w3c-coga-indoor-wayfinding].
- [x] What should happen when location is unavailable, wrong, or offline? Always offer a non-live starting point, visible map and text/landmark directions; disclose uncertainty and test preloaded/offline content, stale-map handling and recovery [@w3c-coga-indoor-wayfinding] [@offline-indoor-routing-study].
- [x] What venue data and on-site validation are required before claiming routes are accurate? Confirm current floor plans, walkable connections, accessible features, closures, decision points, and user-tested instructions with the venue and visitors [@ogc-indoorgml-2] [@museum-path-choice-review] [@smithsonian-exhibition-accessibility].

## Findings Log

_[@key] markers reference sources in research/sources.json._

### Museum visitor UX and orientation

- Visitor path choice is multi-factor and venue-specific; design orientation and route choice around the actual collection/building, not generic route heuristics [@museum-path-choice-review].
- Support visitor agency with clear starting points plus optional structure: themes, short routes, time-aware suggestions and ways to explore freely [@museum-agency-framework] [@museum-mobile-guide-personas] [@musa-museum-indoor-guide].
- Interpretive content can orient attention but should invite looking and discovery rather than force one reading of an object [@museum-label-study] [@museum-agency-framework].

### Accessibility and inclusive wayfinding

- Treat the map as one part of a wayfinding system that also includes physical signs, staff support, sensory information and accessible route details [@smithsonian-exhibition-accessibility] [@historic-england-sensory-map] [@cmhr-wayfinding].
- Offer non-map route descriptions, plain language, consistent landmarks, keyboard/screen-reader operation and alternatives to color-only cues [@minnesota-accessible-web-maps] [@w3c-coga-indoor-wayfinding] [@wcag-22].
- Do not claim step-free access, lift availability or route suitability without venue confirmation and on-site checks [@smithsonian-exhibition-accessibility] [@gem-accessibility-ar].

### Indoor maps, routing and positioning

- Separate visual plan, structured indoor-space data, walkable route graph, positioning estimate and navigation instructions; each is a different deliverable and accuracy claim [@ogc-indoorgml-2] [@esri-indoor-network] [@w3c-coga-indoor-wayfinding].
- A prototype can be useful without continuous positioning; use a user-selected start, visible map and explicit route steps rather than a simulated blue dot presented as real [@musa-museum-indoor-guide] [@w3c-coga-indoor-wayfinding].
- Build graceful uncertainty/offline behavior and avoid collecting precise visitor trails by default; positioning accuracy and privacy depend on implementation and venue context [@wifi-positioning-survey] [@offline-indoor-routing-study].

## Conflicts & Open Questions

- No universal visitor path preference was established; results vary by venue and audience [@museum-path-choice-review].
- Accessibility measurements and platform-specific map guidance need local-code and current implementation checks [@smithsonian-exhibition-accessibility] [@minnesota-accessible-web-maps].
- W3C COGA wayfinding is a Group Note Draft, not a normative recommendation; treat as emerging guidance [@w3c-coga-indoor-wayfinding].
- Search-snippet-only sources support only the narrow claims preserved in their evidence files; do not infer more detailed performance or legal requirements from them.

## Gaps

- Venue floor plans, closures, accessible route attributes and positioning feasibility require direct venue data and site visits; this research does not verify GEM's live indoor mapping capabilities.
- No comparative evidence in this scan establishes that personalized itineraries or live positioning outperform clear physical orientation for all visitors.

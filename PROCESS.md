# How this site got built

Every iteration of the December 2026 redesign is kept as a branch named `process/<version>`, so you can open any version and see where it went next.
On GitHub, switch to the branch; locally, run `git checkout process/<version>` and open `index.html`.

| Branch `process/...` | What it was | What changed next, and why |
| --- | --- | --- |
| `v0-two-worlds` | The previous site: Waterloo CS and Laurier BBA as two halves of one hero, with a view filter and a read meter | Wanted advanced graphics and something nobody else had |
| `v1-xray-lens` | A WebGL contour map; the cursor is a lens showing the CS side under the business side | Too close to an existing site's cursor-reveal; scrapped |
| `v2-ap1-hero` | **AP1**: the site as a processor. A scroll-scrubbed three.js chip: lid lifts, camera dives into an engineering cluster, a business cluster and a shared fabric | Hero kept. The sections below were too plain |
| `v3-ap1-bento` | Glowing bento tiles cut from the die, a scroll timeline, a marquee | Read as generic, too many effects at once |
| `v4-ap1-datasheet` | The lower half as a real chip datasheet on paper, with figures drawn in digits; chip dissolves into numbers | Light mode didn't fit; digit figures didn't read |
| `v5-ap1-blueprint` | Dark engineering blueprint; each project gets an animated technical drawing of how it works; the chip ends as its own linework | Kept as the Engineer view |
| `v6-bba-terminal` | Business view as a trading terminal | Hard on the eyes and still looked like the engineering side |
| `v7-tear-sheet` | Business view as an evening tear sheet (navy, serif, tabular figures); new chip logo; plainer copy | Both view still leaned engineering |
| `v8-mixed` | Both view mixes the two (shared projects carry both graphics), a view dock, Now building, all content moved to `content.js` | Added a cursor per view |
| `v9-cursors` | Engineer: CAD reticle with live coordinates and snapping brackets; Business: a trailing ring that labels links; Both: a split dot chased by both | Current |
| v10 | Both view as a gradient, competitions, Now building diagrams, achievements, hero driven by content.js, per-view resumes, print layout | `process/v10-gamified` |
| v11 | Career OS project, hero labels inside blocks, compact hero panels, canvas cursors (dimension lines, sparkline, orbiting cores), overclock and completion animations | `process/v11-overclock` |
| v12 | Cinematic polish: one timeline, 6 viewport stage, Play tour, chapter compositions, compact datasheet opening, one key handler, platform keycaps, lightweight Simple | `design/ap1-cinematic-polish` (local) |

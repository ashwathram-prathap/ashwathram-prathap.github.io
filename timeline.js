/* AP1 scene timeline: the one source of truth for the scroll story.
   Progress P runs 0 to 1 across the pinned stage. The 3D scene (chip.js), the chapter
   captions, the pinned labels, the Booted achievement and the Play tour all read from here.
   chip.js keeps its original keyframes; warp() maps story time onto them, so the edit
   lives in one table instead of six. */
(function () {
  "use strict";
  /* [story P, original scene p]: holds stretch, travel compresses */
  var WARP = [
    [0, 0], [0.10, 0.075],          /* hero hold, the first scroll cracks the lid */
    [0.22, 0.24],                   /* lid lifts, traces light, the die is revealed */
    [0.27, 0.33],                   /* clean view of the whole die */
    [0.31, 0.40], [0.44, 0.52],     /* fly to ENGINE.GPU, hold */
    [0.49, 0.58], [0.62, 0.66],     /* follow the interconnect to DC.TRACKER, hold */
    [0.67, 0.72], [0.80, 0.81],     /* cross to the business cluster, hold */
    [0.88, 0.92], [0.97, 0.985],    /* pull out, lid returns, blueprint linework */
    [1, 1]
  ];
  function lerpTable(t, x, a, b) {
    if (x <= t[0][a]) return t[0][b];
    for (var i = 1; i < t.length; i++) {
      if (x <= t[i][a]) {
        var k = (x - t[i - 1][a]) / Math.max(1e-6, t[i][a] - t[i - 1][a]);
        return t[i - 1][b] + (t[i][b] - t[i - 1][b]) * k;
      }
    }
    return t[t.length - 1][b];
  }

  /* Story beats, in story progress. `hold` is the stretch where the caption is fully readable. */
  var CHAPTERS = [
    { id: "hero",    label: "Opening",          a: -1,   b: 0.10 },
    { id: "reveal",  label: "The die",          a: 0.15, b: 0.27 },
    { id: "cs",      label: "Engineering",      a: 0.31, b: 0.44 },
    { id: "both",    label: "Shared work",      a: 0.49, b: 0.62 },
    { id: "bba",     label: "Business",         a: 0.67, b: 0.80 },
    { id: "outro",   label: "Open to work",     a: 0.88, b: 1.2 }
  ];

  /* The Play tour: [seconds, story P]. Most of the time sits on the holds. */
  var TOUR = [[0, 0], [1.5, 0.10], [3.5, 0.27], [7, 0.44], [10.5, 0.62], [14, 0.80], [17, 1]];
  var TOUR_LAND = 1.2; /* seconds from the end of the stage to the first sheet content */

  window.AP1T = {
    warp: function (P) { return lerpTable(WARP, P, 0, 1); },
    unwarp: function (p) { return lerpTable(WARP, p, 1, 0); },
    chapters: CHAPTERS,
    chapter: function (id) { for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === id) return CHAPTERS[i]; return null; },
    /* Which chapter is on screen at story progress P */
    at: function (P) {
      var best = CHAPTERS[0];
      for (var i = 0; i < CHAPTERS.length; i++) if (P >= CHAPTERS[i].a - 0.03) best = CHAPTERS[i];
      return best;
    },
    tour: TOUR,
    tourLength: TOUR[TOUR.length - 1][0],
    tourLand: TOUR_LAND,
    tourP: function (s) { return lerpTable(TOUR, s, 0, 1); },
    tourT: function (P) { return lerpTable(TOUR, P, 1, 0); },
    /* Stage length in viewport heights, pinned viewport included */
    stageVh: { desktop: 5.2, phone: 4.8 }
  };
})();

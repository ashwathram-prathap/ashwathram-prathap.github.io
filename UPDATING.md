# Updating the site

Almost everything on the page comes from one file: **`content.js`**.
Edit it, commit, and GitHub Pages publishes the change about a minute later.

> Editing on the `main` branch goes live. To try something first, make a branch, or ask Claude to do it and show you a preview.

## Quickest way (no tools needed)

1. Open `content.js` on github.com and click the pencil icon.
2. Copy a template below into the right list, fill it in.
3. Keep every item's commas: each `{ ... }` is followed by a comma, except the last one in a list.
4. Click **Commit changes**.

## Add something to "Now building"

Put it at the top of `building: [` so the newest shows first.

```js
{
  title: "Project name",
  side: "cs",                    // "cs", "bba" or "both"
  show: "all tech",              // views: "all", "tech" (Engineer), "biz" (Business)
  status: "In progress",         // anything with "Live" in it gets a green dot
  what: "One sentence on what it is.",
  mine: "One sentence on what you did (or leave as \"\").",
  tags: ["Python", "C++"],
  links: [["GitHub", "https://github.com/..."]]
},
```

## Add a project

Add to `projects: [`. Leave `fig` and `figBiz` as `""` unless Claude has drawn a figure for it.

```js
{
  id: "short-id", side: "cs", show: "all tech",
  fig: "", figBiz: "", caption: "", figAlt: "",
  meta: "~/repo-name · Hackathon or context · 2027",
  title: "Project Name",
  params: [
    ["What you measured", "The number", "Under what conditions"]
  ],
  facts: [
    ["What it does", "Two sentences."],
    ["My part", "What you personally built."]
  ],
  stack: ["TypeScript", "React"],
  links: [["GitHub", "https://github.com/..."], ["Devpost", "https://devpost.com/..."]]
},
```

## Add a job or role

Add to `experience: [` (or `leadership: [`), newest first.

```js
{
  when: "2027", side: "bba", show: "all biz", tag: "BBA",
  title: "Role, Company", org: "Team or location",
  bullets: [
    ["What you did, with a number.", ""],
    ["A bullet that only shows in Business view.", "all biz"]
  ]
},
```

## Change links

`socials` (your own accounts) and `channel` (ashwa.builds) are at the bottom of `content.js`.

## Things that live elsewhere

| What | Where |
| --- | --- |
| The 3D chip's blocks | `die.js` (ask Claude: the camera shots in `chip.js` depend on the layout) |
| The scroll chapters over the chip | `index.html`, the `chap` blocks near the top |
| Highlights, key figures, About text | `index.html`, the `sheet` section |
| Resume | replace `resume.pdf` |
| Search and preview text | the `<head>` of `index.html`, plus `llms.txt` |

## Rules for this site

- Only true facts with real numbers. No em dashes.
- Team results stay credited to the team.

## Added Dec 19 (v10)

- **Competitions**: add a row to `competitions` in `content.js` (name, kind, when, status: going / competed / award, note, links). Newest first.
- **Hero chapters and chip labels**: `chip` in `content.js`. `chip.blocks` renames the labels on the die; `chip.chapters` holds the three hero panels (cs, both, bba). The "Now building" line at the end of the hero is built from `building` automatically.
- **Now building diagrams**: set `fig` on a building item to one of `orderbook`, `drop`, `channel` (drawings live in `figures.js`). Leave it out for no diagram.
- **Resumes**: `resume.pdf` is the SWE resume, `resume-business.pdf` the business one. Business view links the business one automatically. Replace the files to update (phone number removed for the public site).

## Added Dec 19 (v11)

- **Achievement animations** live in `fx.js` (overclock and "every block lit"). The cursors live in `cursor.js`. Neither needs editing to add content.
- **Hero block labels** come from `chip.blocks` in `content.js` and now sit inside each block's top-left corner.

## Link preview image (og-ap1.png)
The picture that shows when the link is shared. Source: `tools/og.html` (1200 x 630). If you change it, save it under a new file name and update the `og-ap1.png` lines in `index.html`, because iMessage, LinkedIn and X cache previews by URL.

## Simple view
Older or low-power devices (fewer than 4 CPU cores, under 4 GB memory, Data Saver on, iOS below 15, Android below 9, no WebGL) and people with reduced motion get a calm page: still chip image, no cursors, effects or achievements. Anyone can switch with the "Simple view" / "Full view" button in the top bar (remembered on that device). Links can force it: `?mode=simple` or `?mode=full`. If the 3D chip still runs slowly after lowering its own resolution, the page offers the simple view.


## Dec 20: cinematic polish (branch design/ap1-cinematic-polish)

- **One story timeline**: `timeline.js`. Chapter windows, the Play tour timings and the scroll length all live there. chip.js keeps its original keyframes; `warp()` maps story time onto them.
- **Shared facts**: `facts` at the top of `content.js` (benchmark numbers, tracker snapshot and the CAL-3 record, résumé per view). Chapters, project entries and the business ticker read from it.
- **Chapters on the chip**: `chip.chapters` in `content.js`. `cs` has a lead readout, `both` shows the sourced record, `bba` an editorial line with the team result.
- **Projects**: new fields `size`, `summary`, `lead`, `bars`, `detailsLabel`, `order` per view. Figure IDs (ENGINE.GPU and so on) come from the caption and never change; section numbers are worked out from what is visible.
- **Behaviour**: `site.js` replaced the inline script: one key handler, the menu, lenses, links, reading meters, achievements, the tour.
- **Full vs Simple**: decided in the boot script in `<head>`. Simple never loads Three.js, chip.js, cursor.js or fx.js. `?mode=simple` / `?mode=full` override for the visit.
- **Stills**: `assets/ap1-hero-wide.jpg` and `assets/ap1-hero-portrait.jpg` are the first-paint posters, `assets/ap1-die.jpg` is the Simple still. All three are rendered from the real scene; re-render them if the chip changes.

## Way-back machine (`wayback/`)

`wayback/index.html` shows the major versions. `wayback/v1/` and `wayback/v2/` are frozen copies (not indexed by search engines; their résumé links point to the current `resume.pdf`). When you do the next big redesign, copy the old page into `wayback/v3/` and add a stop in `wayback/index.html`. Check the copy for anything you have since removed or corrected.

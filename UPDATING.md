# Updating AP1

This is a static GitHub Pages site. Preview from the repository root with
`python3 -m http.server 8080 --bind 127.0.0.1` and open <http://127.0.0.1:8080/>.
The 3D module needs an HTTP server. No install or compilation is necessary.
Pushing to main publishes the site. Review changes on a separate branch first.
The process branches and PROCESS.md document earlier designs.

## Editing content

Use true, sourced facts, give team credit and avoid em dashes in public copy.
Keep personal phone numbers and private application materials off this site.

Most edits belong in **content.js**. Edit the matching item in the list or add a
new object. Reload the local preview. No generated page needs to be checked in.
For example, a project can be as simple as this.

```js
{
  id: "stable-project-id",
  title: "Project name",
  kind: "Project type or event",
  intro: "What the project lets somebody do.",
  role: "What I personally did.",
  details: ["How it works", "An optional extra paragraph."],
  links: [["View the project", "https://example.com/"]]
},
```

- Use unique, lowercase, URL-safe IDs. Keep existing IDs stable for shared links.
- An optional tech or biz sentence replaces the intro in that view. Every view
  keeps the full list. The first object specifies the leading project IDs.
  A visual key refers to a specific evidence figure in render.js. Omit it for a
  normal text entry. Only use real evidence for a figure.
- Experience and leadership entries take id, date, title, role and text. The
  building list uses the same format with optional links. Competitions accept
  date, title, text, links and an optional until date in YYYY-MM-DD for plans.
  Expired plans disappear. Add results separately when confirmed.
- Edit term, email, socials and resumes near the top. Replace resume.pdf for
  All and Engineering, resume-business.pdf for Business. Review availability,
  planned events and the channel description each term.
- Record P001 is a dated sample from the separately hosted tracker. Refresh the
  date, numeric fields and evidence references together using that project's
  public tracker-data and primary source. Raw source records stay in that app.
  Engine metrics and robotics team numbers also feed the tour.
- Keep the evergreen, script-free summary and links in index.html accurate
  when retiring work or changing contact details. That file also contains the
  hero, education, skills and search metadata. Update llms.txt and sitemap.xml
  for substantive changes. Never put private information into a fallback.
- The active social image is og-work.png. Its source is tools/og.html. Capture
  at 1200 by 630 after the fonts load. To invalidate preview caches, choose a new
  filename and update all image references in index.html. Keep old URLs valid.

## The chip

die.js defines the artwork, including the block coordinates. The three tour
entries in content.js point to IDs shared by the artwork and real HTML targets.
tour.js controls playback, preferences, flat highlights and lazy loading.
chip.js owns the WebGL model and GPU resources. Use a browser with WebGL 2.

The poster is a genuine transparent WebP render of the resting chip. After
changing the geometry, regenerate it from the local homepage with this browser
console snippet, using the same rest pose as tour.js.

```js
await document.fonts.ready
const { buildChip } = await import("./chip.js")
const canvas = document.createElement("canvas")
const model = buildChip(canvas, true)
model.size(700, 500, 1.6)
model.draw({x: -0.88, z: 0.55, zoom: 0, lift: 1, sweep: 0, weights: {}})
const link = document.createElement("a")
link.href = canvas.toDataURL("image/webp", 0.93)
link.download = "ap1.webp"
link.click()
model.dispose()
```

Replace assets/ap1.webp with that file. The local Geist and Geist Mono Latin
variable fonts are from Fontsource, with their SIL OFL licenses in assets/.
Three.js and RoomEnvironment remain in vendor/ with the Three.js license.

## Before merging

1. Open at desktop and phone widths, including 320px. Check Work, Experience,
   Contact, all links, copy feedback and visible focus. Test the menu with Tab,
   Shift+Tab, arrows, Enter, Escape and Cmd/Ctrl+K.
2. Switch All, Business and Engineering. Check the order and every PDF link.
   Test /?view=business#engine and /?view=engineering#leadership. Confirm that
   browser history, direct reload and the sticky header preserve destinations.
3. Play one tour. Check lid lift, Engine, Tracker, Robotics, Pause, Resume,
   Replay, End, Escape, selecting a stop and scrolling away. The page must
   stay still when the tour runs and the tour must wait for explicit replay.
4. Test /?mode=simple, /?mode=full, OS reduced motion, disabled JavaScript,
   blocked WebGL and print. Switch Simple view from the menu. Under reduced
   motion or Simple view, the index works manually without loading Three.js.
5. Check that CAL-3's two power measures, the benchmark context, team credit
   and full degree names remain readable at narrow widths and large text sizes.

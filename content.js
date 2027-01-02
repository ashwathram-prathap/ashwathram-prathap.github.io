/* ============================================================================
   SITE CONTENT: edit this file to update the website.
   Every project, role, link and "now building" item lives here.
   How-to with copy-paste templates: see UPDATING.md in this repo.

   side:  "cs"   = engineering (Waterloo CS)
          "bba"  = business (Laurier BBA)
          "both" = needs both
   show:  which views it appears in: "all", "tech" (Engineer), "biz" (Business).
          Write them separated by spaces, e.g. "all tech".
   Shared facts (benchmark, tracker snapshot) live in `facts` at the top so the
   3D chapters, project entries and summaries all quote the same numbers.
   ============================================================================ */

window.SITE = {

  /* ---------- Shared facts: one source for every place a number appears ---------- */
  facts: {
    engine: { model: "Qwen2.5-7B", precision: "4-bit", throughput: "22.3", memory: "4.10 GiB", relative: "82%", before: 29, after: 97, speedup: "3.1×" },
    tracker: {
      url: "https://ashwathram.ca/dc-deal-tracker/site/", build: "30 Nov 2026", checked: "16 Nov 2026",
      projects: 40, deals: 17, provinces: 5, rows: 567, sources: 53, tests: 166,
      record: { name: "eStruxture CAL-3", id: "P001", place: "Rocky View County, Alberta",
        design: "90 MW", computing: "70 MW",
        why: "Same facility, two scopes: the design rating covers the whole building, and 70 MW of it is available to computing equipment.",
        source: ["Government of Alberta major projects record", "https://majorprojects.alberta.ca/details/eStruxture-CAL-3-Data-Centre/11416"] }
    },
    resumes: { all: "resume.pdf", tech: "resume.pdf", biz: "resume-business.pdf" },
    email: "prathapashwathram@gmail.com"
  },

  /* ---------- Selected work index at the top of the datasheet ----------
     [die block label, what it points at, anchor, views] */
  index: [
    ["ENGINE.GPU", "22.3 tokens/s on a MacBook", "#engine", "all tech", "cs"],
    ["DC.TRACKER", "follow a number to its source", "#tracker", "all tech biz", "both"],
    ["FRC.FUND", "$100K+ team sponsorship", "#frc", "all biz", "bba"],
    ["UNIMATE.NPU", "two sponsor awards", "#unimate", "all tech", "cs"],
    ["CUBE.IMU", "built to balance on a corner", "#cube", "all tech", "cs"],
    ["POLICY.BUDGET", "a $4M/yr request, drafted", "#mp-office", "biz", "bba"],
    ["CAREER.OS", "the system behind my search", "#careeros", "all tech biz", "both"]
  ],

  /* ---------- Now building (newest first) ---------- */
  building: [
    {
      title: "market-sim",
      fig: "orderbook",
      side: "both",
      show: "all tech biz",
      status: "In progress",
      what: "A market-making and options simulator, built in public with Caleb Drapeau. The drawing is an illustrative order book, not live data.",
      mine: "I'm hand-writing the C++ order book and matching engine. Caleb owns the Python pricing, hedging and risk side.",
      tags: ["C++", "Python", "Quant"],
      links: [["GitHub", "https://github.com/ashwathram-prathap/market-sim"]]
    },
    {
      title: "Study guides",
      side: "cs",
      show: "all tech",
      status: "Live",
      what: "Four free, interactive study sites I made for classmates, with lessons and practice questions.",
      mine: "Built with AI tools.",
      tags: ["Web", "JavaScript", "AI tools"],
      links: []
    },
    {
      title: "Dibs",
      fig: "drop",
      side: "cs",
      show: "all tech",
      status: "Live",
      what: "At 9 PM ET a category drops. Each answer can belong to one person worldwide that night.",
      mine: "Built in 72 hours with Codex and Claude.",
      tags: ["Web", "Cloudflare", "Codex"],
      links: [["Play", "https://dibs.here"]]
    },
    {
      title: "ashwa.builds",
      fig: "channel",
      side: "both",
      show: "all tech biz",
      status: "Starting January 2027",
      what: "Short videos about hard tech, explained quickly, and conversations with people building things. On Instagram, TikTok, YouTube and X.",
      mine: "The edit pipeline is part of the experiment.",
      more: "Whisper and FFmpeg prep the footage. Claude cuts, grades and captions on the DaVinci Resolve timeline through a Lua bridge I set up inside Resolve, and I review every edit. A research loop I'm testing breaks reference reels into hooks, pacing and structure, then into my next script and shot list.",
      tags: ["Claude", "DaVinci Resolve", "Lua", "Whisper", "FFmpeg"],
      links: [["Instagram", "https://www.instagram.com/ashwa.builds/"], ["TikTok", "https://www.tiktok.com/@ashwa.builds"], ["YouTube", "https://www.youtube.com/@ashwa.builds"], ["X", "https://x.com/ashwabuilds"], ["Channel email", "mailto:ashwa.builds@gmail.com"]]
    }
  ],

  /* ---------- Projects ----------
     size:    "feature" (large drawing) or "" (compact entry)
     summary: what I did, in one sentence; shown before the drawing on phones
     lead:    [value, unit, conditions] the one piece of evidence to see first
     fig:     the blueprint drawing ("engine", "pipeline", "voice", "graph", "cube", "os"), or "" for none
     figBiz:  a second figure for the Business view ("record", "screen"), or "" for none
     order:   position per view, lowest first: { all, tech, biz } */
  projects: [
    {
      id: "engine", side: "cs", show: "all tech", size: "feature", order: { all: 1, tech: 1, biz: 9 },
      summary: "I directed Codex agents to build a language-model inference engine from scratch in C++20 and Apple Metal, and it runs a 7B model on my MacBook.",
      lead: ["22.3", "tokens/s", "Qwen2.5-7B · 4-bit decode · project measurement"],
      bars: { label: "Weight bandwidth, before and after the 4-bit kernel fix", unit: "GB/s", before: 29, after: 97, note: "Reported separately: 3.1× faster decode after the same fix." },
      detailsLabel: "Benchmark conditions",
      fig: "engine", figBiz: "", caption: "ENGINE.GPU · inference path",
      figAlt: "Diagram of the inference path as a stack: BPE tokenizer, grouped-query attention, KV cache and 4-bit Apple Metal kernels, with tokens rising through it",
      meta: "~/llm-engine · Built with Codex · 2026",
      title: "LLM Inference Engine",
      params: [
        ["Decode throughput", "22.3 tok/s", "Qwen2.5-7B, 4-bit"],
        ["Memory", "4.10 GiB", "Qwen2.5-7B, 4-bit"],
        ["Throughput vs llama.cpp", "82%", "Of llama.cpp's decode throughput, byte-identical weights (not 82% faster)"],
        ["Weight bandwidth", "29 → 97 GB/s", "After a 4-bit GPU kernel fix"],
        ["Decode speed-up", "3.1×", "Reported for the same kernel fix"]
      ],
      facts: [
        ["What it is", "A large language model inference engine built from scratch in C++20 and Apple Metal on my MacBook, by directing Codex AI coding agents. It runs GPT-2 and Qwen2.5 (0.5B and 7B), with a BPE tokenizer, KV cache, grouped-query attention and 4-bit quantization. Logits match Hugging Face on the short checks."]
      ],
      stack: ["C++20", "Apple Metal", "Codex"],
      links: [["Read the source", "https://github.com/ashwathram-prathap/metal-llm-engine"]]
    },
    {
      id: "tracker", side: "both", show: "all tech biz", size: "feature", order: { all: 2, tech: 4, biz: 1 },
      summary: "Look up a Canadian data centre, see who backs it and follow any number to its source.",
      lead: ["40", "projects", "17 deals · 5 provinces · build of 30 Nov 2026"],
      detailsLabel: "Scope and checks",
      figBizLabel: "A sourced record", figLabel: "Evidence pipeline",
      fig: "pipeline", figBiz: "record", caption: "DC.TRACKER · evidence pipeline",
      figAlt: "Diagram: 53 source pages become 567 evidence rows, pass a schema validator and 166 tests, and build a map site, an Excel workbook and a brief",
      meta: "Built with Codex · 2026",
      title: "Canadian Data Centre Deal Tracker",
      params: [
        ["Projects", "40", "Across 5 provinces, build of 30 Nov 2026"],
        ["Deals", "17", "Each backed by a source quote"],
        ["Evidence rows", "567", "All matched to 53 source pages by a Python checker"],
        ["Tests", "166", "Plus a schema validator, gating one build"]
      ],
      facts: [["Build", "One build outputs a live map site, an Excel workbook and a brief."]],
      stack: ["Python", "pytest", "JavaScript", "Codex"],
      links: [["Open the tracker", "https://ashwathram.ca/dc-deal-tracker/site/"]]
    },
    {
      id: "careeros", side: "both", show: "all tech biz", order: { all: 6, tech: 6, biz: 3 },
      summary: "I use one dashboard to keep my co-op applications, outreach and interview prep in sync, and I published the system as a template.",
      lead: ["Claude drafts,", "I send", "Nothing goes out without my approval"],
      detailsLabel: "How it's set up",
      fig: "os", figBiz: "", caption: "CAREER.OS · update, merge, dashboard",
      figAlt: "Diagram: working chats write dated update files, a daily merge folds them into one state file, which refreshes a dashboard every chat reads first",
      meta: "~/claude-career-os · Open source · 2026",
      title: "claude-career-os",
      params: [
        ["Custom skills", "9", "Applications, résumé, outreach, posts and more"],
        ["Scheduled tasks", "8", "They gather, draft and update trackers. They never send."]
      ],
      facts: [
        ["What it is", "A career operating system built on a single Claude Project: applications, networking, competitions, interview prep, resume and website, run as chats, skills and scheduled tasks that share one source of truth."],
        ["Rules", "Statuses only move up with evidence (a confirmation email or sent-folder entry). Claude drafts; I send, submit and post. Nothing goes out without a human."]
      ],
      stack: ["Claude", "MCP connectors", "Markdown"],
      links: [["Read the source", "https://github.com/ashwathram-prathap/claude-career-os"]]
    },
    {
      id: "unimate", side: "cs", show: "all tech", order: { all: 4, tech: 3, biz: 9 },
      summary: "I co-led a four-person team at Pivot Hacks 2026 and built most of the Chrome extension for a voice planner made in 12 hours.",
      lead: ["2", "sponsor awards", "Best Use of Snowflake · Best Use of Backboard.io"],
      detailsLabel: "Team results",
      fig: "voice", figBiz: "", caption: "UNIMATE.NPU · voice to plan",
      figAlt: "Diagram: a voice waveform becomes a list of tasks and constraints, ranked into Now, Next and Can wait",
      meta: "~/unimate · Pivot Hacks 2026 · Team of 4 · 12 hours",
      title: "UniMate",
      params: [
        ["Plan time", "28 s → 4 s", "Team result, through 4 forced pivots"],
        ["Constraints ranked", "6+", "With a deterministic fallback"],
        ["Awards", "2", "Best Use of Snowflake, Best Use of Backboard.io"]
      ],
      facts: [
        ["What it does", "A voice-first planner for overloaded students, shipped as a mobile app and Chrome extension. You talk through your day; it pulls out tasks and constraints and tells you the one thing to do now, what's next and what can wait."],
        ["My part", "Co-led the team of 4 and built most of the Chrome extension."]
      ],
      stack: ["TypeScript", "Node.js", "Snowflake Cortex", "ElevenLabs"],
      links: [["See the project on Devpost", "https://devpost.com/software/unimate-iu6ye8"]]
    },
    {
      id: "sidecall", side: "both", show: "all tech biz", order: { all: 5, tech: 5, biz: 2 },
      summary: "Our Cal Hacks team built breach response for private-equity portfolios: when a shared vendor login leaks, related companies are flagged and payments wait for a human.",
      lead: ["0 / 0", "misses / false holds", "On 18 cases we planted ourselves, not a benchmark"],
      detailsLabel: "Test results",
      figBizLabel: "Sample review screen", figLabel: "Breach graph",
      fig: "graph", figBiz: "screen", caption: "SIDECALL.SEC · breach graph",
      figAlt: "Diagram: a breached vendor login linked to portfolio companies; the sister companies that share it are flagged and their payments held until a controller verifies",
      meta: "Cal Hacks 13.0 · UC Berkeley · Team of 4 · 2026",
      title: "Sidecall",
      params: [
        ["Misses / false holds", "0 / 0", "On 18 cases we planted ourselves, not a benchmark"],
        ["One test report", "304 payments held", "Across 303 companies in about 1.4 s, in our test suite"]
      ],
      facts: [["How it decides", "Holds are rule-based. Claude only drafts the alerts that a controller reads before releasing a payment."], ["Team", "Built by a team of four at Cal Hacks 13.0."]],
      stack: ["Convex", "React", "TypeScript", "Claude"],
      links: [["See the project on Devpost", "https://devpost.com/software/sidecall"]]
    },
    {
      id: "cube", side: "cs", show: "all tech", order: { all: 3, tech: 2, biz: 9 },
      summary: "Evan Chiu and I are building a cube that's supposed to balance on one corner. It doesn't yet. I do the software, Evan does the hardware, and we help each other.",
      lead: ["4", "days", "to a first Arduino prototype"],
      detailsLabel: "Prototype and STM32 port",
      fig: "cube", figBiz: "", caption: "CUBE.IMU · schematic, not a recording",
      figAlt: "Schematic of a cube poised on one corner with three reaction wheels, an IMU and an STM32F411. Illustrative, not footage of the prototype.",
      meta: "~/balancing-cube · With Evan Chiu",
      wip: true,
      title: "Reaction-Wheel Balancing Cube",
      params: [
        ["First prototype", "4 days", "Arduino"],
        ["Attitude estimation", "500 Hz", "Planned rate for the STM32F411 port, in progress"],
        ["State-feedback control", "200 Hz", "Planned rate for the STM32F411 port, in progress"]
      ],
      facts: [
        ["What it does", "A cube being built to balance on its corner using three reaction wheels, as a first step toward building a UAV from scratch. The design follows the open-source remrc/Self-Balancing-Cube."],
        ["My part", "The software, with help from Evan: IMU reads, quaternion orientation math and the PID loop on the Arduino prototype, using Codex code I checked and edited by hand. We're now porting it to an STM32F411. Evan does the hardware, and I help with that."]
      ],
      stack: ["Arduino C++", "STM32", "IMU"],
      links: []
    }
  ],

  /* ---------- Experience (newest first) ---------- */
  experience: [
    {
      id: "dataannotation", when: "Dec 2026 to now", side: "cs", show: "all tech", tag: "CS",
      title: "LLM Code Evaluator (Contract)", org: "DataAnnotation, remote",
      bullets: [
        ["Review AI-generated code for errors and compare outputs from AI models as an independent contractor.", ""],
        ["Test AI models on coding tasks, find bugs in their output, and assess the quality of their reasoning.", ""],
        ["Probe AI models for confidently wrong answers by checking their claims against the code itself.", ""]
      ]
    },
    {
      id: "frc", when: "2024 to 2026", side: "both", show: "all tech biz", tag: "CS × BBA",
      title: "Team Lead & Business Lead, FIRST Robotics Competition", org: "Bishop P. F. Reding CSS, Milton",
      lead: { all: "I led the business team behind our robot, then the whole team.", tech: "I directed the robot's autonomous driving work for competition matches.", biz: "Our team raised over $100,000 together, and I led the 12-student business team." },
      bullets: [
        ["My teammates and I raised over $100,000 together for build, travel and competitions.", "all biz"],
        ["Led the 12-student business team: sponsor outreach, cold-calling training and in-kind sponsorships.", "all biz"],
        ["Led the full team and directed development of the robot's autonomous driving routines.", ""]
      ]
    },
    {
      id: "zebra", when: "2025 to 2026", side: "bba", show: "all biz", tag: "BBA",
      title: "Social Media & Marketing Consultant", org: "Zebra Canada",
      bullets: [
        ["Analyzed audience segmentation, A/B test and ad performance data to sharpen ad targeting.", ""],
        ["Set up a marketing venture running Gen Z-focused campaigns for medium-to-large businesses.", ""]
      ]
    },
    {
      id: "mp-office", when: "2025", side: "bba", show: "all biz", tag: "BBA",
      title: "Policy & Communications Intern", org: "Office of the Member of Parliament, Milton",
      bullets: [
        ["Drafted a federal budget request seeking $4M a year over five years.", ""],
        ["Separately, researched the traffic, emissions and labour impacts of a contested CN logistics hub.", ""],
        ["Created 30+ social posts for constituents.", ""]
      ]
    },
    {
      id: "taekwondo", when: "2021 to 2024", side: "both", show: "all tech biz", tag: "3rd Dan",
      title: "Taekwondo Instructor", org: "Top Level Taekwondo & Martial Arts Academy",
      bullets: [["Taught students aged 5 to 50, from one-on-one sessions to classes of about 30, including students with special needs. I hold a 3rd Dan black belt.", ""]]
    }
  ],

  /* ---------- Leadership ---------- */
  leadership: [
    {
      id: "sbafa", when: "2024 to 2026", side: "bba", show: "", tag: "BBA",
      title: "Founder & President, Student Business & Finance Association", org: "Oakville and Milton",
      bullets: [
        ["Started an inter-school business association and grew it into multiple chapters of 30+ members.", ""],
        ["Directed a three-person leadership team running business and soft-skills workshops for Grade 9 and elementary students.", ""]
      ]
    },
    {
      id: "senate", when: "2024 to 2026", side: "bba", show: "", tag: "BBA",
      title: "Lead Senator & Human Rights & Equity Council Chair", org: "Halton Catholic District School Board Student Senate",
      bullets: [["Chaired the student senate's Human Rights & Equity Council. The board serves about 36,000 students.", ""], ["Worked with 12+ senators to upgrade a board-wide special education program.", ""]]
    }
  ],

  /* ---------- Links (footer and contact) ---------- */
  socials: [
    ["GitHub", "https://github.com/ashwathram-prathap"],
    ["LinkedIn", "https://www.linkedin.com/in/ashwathram-prathap/"],
    ["X", "https://x.com/ashwabuilds"]
  ],
  channel: [
    ["TikTok", "https://www.tiktok.com/@ashwa.builds"],
    ["YouTube", "https://www.youtube.com/@ashwa.builds"],
    ["X", "https://x.com/ashwabuilds"],
    ["Instagram", "https://www.instagram.com/ashwa.builds/"],
    ["Channel email", "mailto:ashwa.builds@gmail.com"]
  ],

  /* ---------- Competitions (small entries, newest first) ----------
     status: "Going", "Competed", "Award", or anything short */
  competitions: [
    { name: "UofTHacks 14", kind: "Hackathon", when: "Jan 2027", side: "cs", show: "all tech", status: "Upcoming", upcoming: true, note: "University of Toronto." },
    { name: "DeltaHacks 13", kind: "Hackathon", when: "Jan 2027", side: "cs", show: "all tech", status: "Upcoming", upcoming: true, note: "McMaster University." },
    { name: "Greenovation 2026", kind: "Case competition", when: "Nov 2026", side: "bba", show: "all biz", status: "Competed",
      note: "Laurier's Waterloo campus diverts 23% of its waste from landfill; Brantford diverts 72%. Our team of five pitched The Hawk Waste Games: six residences compete for six weeks, with lobby scoreboards and coaches at the bins, with a target of 33%. My role: operations and logistics lead. Didn't make finals.",
      links: [["Team post", "https://www.linkedin.com/feed/update/urn:li:ugcPost:7527483814252785665/"]] },
    { name: "Toronto Case Summit 2026", kind: "Case competition", side: "bba", show: "all biz", status: "Competed", when: "Nov 18, 2026", note: "64 teams, 237 competitors. The case: help a fictional North American bank win early-career customers with AI and digital banking, with AWS behind the technology. Our team of four proposed an AI banking assistant that automates routine money tasks, like moving part of each paycheque into investments, plus a rewards program toward a first home, measured by daily KPIs. Hosted by the Laurier Case Team, sponsored by TD, judged by AWS and TD. Didn't win.",
      links: [["Team post", "https://www.linkedin.com/feed/update/urn:li:activity:7527205402782982145/"]] },
    { name: "Cal Hacks 13.0", kind: "Hackathon", when: "Oct 2026", side: "both", show: "all tech biz", status: "Competed", note: "UC Berkeley. Built Sidecall with a team of four.", links: [["Sidecall", "#sidecall"]] },
    { name: "Pivot Hacks 2026", kind: "Hackathon", when: "2026", side: "cs", show: "all tech", status: "2 awards", award: true, note: "Built UniMate with a team of four in 12 hours. Best Use of Snowflake and Best Use of Backboard.io.", links: [["UniMate", "#unimate"]] }
  ],

  /* ---------- The 3D chip at the top ----------
     blocks: the label pinned to each block on the die (the layout itself is fixed).
     chapters: the big text and numbers shown while the camera visits each cluster. */
  chip: {
    blocks: {
      engine: "LLM inference engine", cube: "Balancing cube", unimate: "UniMate",
      tracker: "Data centre deal tracker", sidecall: "Sidecall",
      frc: "FRC sponsorship", policy: "Budget request", zebra: "Zebra Canada", sbafa: "Business association"
    },
    /* The three stops on the die. Each has its own composition:
       cs = a measured readout, both = one sourced record, bba = an editorial statement and team result. */
    chapters: {
      cs: {
        kicker: "ENGINE.GPU · Waterloo CS",
        title: "Running a 7B model on my MacBook.",
        lead: ["22.3", "tokens/s", "Qwen2.5-7B · 4-bit decode"],
        more: [["4.10 GiB", "memory, same run"], ["82%", "of llama.cpp's throughput, byte-identical weights"]],
        note: "C++20 and Apple Metal, built by directing Codex agents.",
        link: ["See the benchmark", "#engine"]
      },
      both: {
        kicker: "DC.TRACKER · shared work",
        title: "Why does one data centre have two power ratings?",
        record: true,
        scope: "40 projects · 17 deals · build of 30 Nov 2026",
        link: ["Open the tracker entry", "#tracker"]
      },
      bba: {
        kicker: "FRC.FUND · Laurier BBA",
        title: "I led the business team behind our robot.",
        lead: ["$100K+", "", "raised by our robotics team, together"],
        more: [["12", "students on the business team I led"]],
        aside: "Separately, at an MP's office, I drafted a federal budget request seeking $4M a year over five years.",
        link: ["Read the robotics entry", "#frc"]
      }
    }
  }
};

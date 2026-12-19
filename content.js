/* ============================================================================
   SITE CONTENT: edit this file to update the website.
   Every project, role, link and "now building" item lives here.
   How-to with copy-paste templates: see UPDATING.md in this repo.

   side:  "cs"   = engineering (Waterloo CS)
          "bba"  = business (Laurier BBA)
          "both" = needs both
   show:  which views it appears in: "all", "tech" (Engineer), "biz" (Business).
          Write them separated by spaces, e.g. "all tech".
   ============================================================================ */

window.SITE = {

  /* ---------- Now building (newest first) ---------- */
  building: [
    {
      title: "market-sim",
      fig: "orderbook",
      side: "both",
      show: "all tech biz",
      status: "In progress",
      what: "A market-making and options simulator, built in public with Caleb Drapeau.",
      mine: "I'm hand-writing the C++ order book and matching engine; Caleb builds the Python pricing, hedging and risk side.",
      tags: ["C++", "Python", "Quant"],
      links: [["GitHub", "https://github.com/ashwathram-prathap/market-sim"]]
    },
    {
      title: "Dibs",
      fig: "drop",
      side: "cs",
      show: "all tech",
      status: "Live",
      what: "A daily web game: one category drops at 9 PM ET, and each answer can be claimed by one person worldwide, first come first served.",
      mine: "Built in 72 hours with Codex and Claude.",
      tags: ["Web", "Cloudflare", "Codex"],
      links: [["Play", "https://dibs.here"]]
    },
    {
      title: "ashwa.builds",
      fig: "channel",
      side: "both",
      show: "all tech biz",
      status: "Posting from January 2027",
      what: "My build-in-public channel: hard tech, explained quickly, plus conversations with people building things.",
      mine: "Testing an AI edit pipeline: Whisper and FFmpeg prep the footage, Claude cuts, grades and captions on the DaVinci Resolve timeline through a Lua bridge I set up, and I review every edit. A research loop turns reference reels into my next script and shot list.",
      tags: ["Claude", "DaVinci Resolve", "Lua", "Whisper", "FFmpeg"],
      links: [["TikTok", "https://www.tiktok.com/@ashwa.builds"], ["X", "https://x.com/ashwabuilds"], ["Instagram", "https://www.instagram.com/ashwa.builds/"], ["Email", "mailto:ashwa.builds@gmail.com"]]
    }
  ],

  /* ---------- Projects ----------
     fig:    the blueprint drawing ("engine", "pipeline", "voice", "graph", "cube"), or "" for none
     figBiz: a business chart shown in Business and Both views ("funnel", "screen"), or "" for none */
  projects: [
    {
      id: "engine", side: "cs", show: "all tech",
      fig: "engine", figBiz: "", caption: "ENGINE.GPU · inference path",
      figAlt: "Diagram of the inference path as a stack: BPE tokenizer, grouped-query attention, KV cache and 4-bit Apple Metal kernels, with tokens rising through it",
      meta: "~/llm-engine · Built with Codex · 2026",
      title: "LLM Inference Engine",
      params: [
        ["Decode throughput", "22.3 tok/s", "Qwen2.5-7B, 4-bit"],
        ["Memory", "4.09 GiB", "Qwen2.5-7B, 4-bit"],
        ["Speed vs llama.cpp", "82%", "Byte-identical weights"],
        ["Weight bandwidth", "29 → 97 GB/s", "After a 4-bit GPU kernel fix (3.1x faster decode)"]
      ],
      facts: [
        ["What it is", "A large language model inference engine built from scratch in C++20 and Apple Metal on my MacBook, by directing Codex AI coding agents. It runs GPT-2 and Qwen2.5 (0.5B and 7B), with a BPE tokenizer, KV cache, grouped-query attention and 4-bit quantization. Logits match Hugging Face."]
      ],
      stack: ["C++20", "Apple Metal", "Codex"],
      links: []
    },
    {
      id: "tracker", side: "both", show: "all tech biz",
      fig: "pipeline", figBiz: "funnel", caption: "DC.TRACKER · evidence pipeline",
      figAlt: "Diagram: 53 source pages become 567 evidence rows, pass a schema validator and 125 tests, and build an offline map site, an Excel workbook and a brief",
      meta: "Built with Codex · 2026",
      title: "Canadian Data Centre Deal Tracker",
      note: "Where the two degrees meet: deal research built like software.",
      params: [
        ["Projects", "40", "Across 5 provinces"],
        ["Deals", "17", "Each backed by a source quote"],
        ["Evidence rows", "567", "All matched to 53 source pages by a Python checker"],
        ["Tests", "125", "Plus a schema validator, gating one build"]
      ],
      facts: [["Build", "One build outputs an offline map site, an Excel workbook and a brief."]],
      stack: ["Python", "pytest", "JavaScript", "Codex"],
      links: [["Live demo", "https://ashwathram.ca/dc-deal-tracker/site/"]]
    },
    {
      id: "careeros", side: "both", show: "all tech biz",
      fig: "os", figBiz: "", caption: "CAREER.OS · one source of truth",
      figAlt: "Diagram: working chats write dated update files, a daily merge folds them into one state file, which refreshes a dashboard every chat reads first",
      meta: "~/claude-career-os · Open source · 2026",
      title: "claude-career-os",
      note: "The system I run my own co-op search on, published as a template.",
      params: [
        ["Custom skills", "9", "Applications, resume, outreach, posts and more"],
        ["Scheduled tasks", "7", "All read-only toward the outside world"],
        ["Sources of truth", "1", "Every chat reads the same dashboard first"]
      ],
      facts: [
        ["What it is", "A career operating system built on a single Claude Project: applications, networking, competitions, interview prep, resume and website, run as chats, skills and scheduled tasks that share one source of truth."],
        ["Rules", "Statuses only move up with evidence (a confirmation email or sent-folder entry). Claude drafts; I send, submit and post. Nothing goes out without a human."]
      ],
      stack: ["Claude", "MCP connectors", "Markdown"],
      links: [["GitHub", "https://github.com/ashwathram-prathap/claude-career-os"]]
    },
    {
      id: "unimate", side: "cs", show: "all tech",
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
        ["My part", "Co-led the team of 4 and built the whole Chrome extension."]
      ],
      stack: ["TypeScript", "Node.js", "Snowflake Cortex", "ElevenLabs"],
      links: [["Devpost", "https://devpost.com/software/unimate-iu6ye8"]]
    },
    {
      id: "sidecall", side: "both", show: "all tech biz",
      fig: "graph", figBiz: "screen", caption: "SIDECALL.SEC · breach graph",
      figAlt: "Diagram: a breached vendor login linked to portfolio companies; the sister companies that share it are flagged and their payments held until a controller verifies",
      meta: "Cal Hacks 13.0 · UC Berkeley · Team of 4 · 2026",
      title: "Sidecall",
      params: [
        ["Misses / false holds", "0 / 0", "Across 18 test scenarios"],
        ["Report size", "304 payments", "Across 303 companies, about 1.4 s"]
      ],
      facts: [["What it does", "Breach response for private-equity portfolios. Flags sister companies that share a breached vendor login and holds at-risk payments until a controller verifies them. Claude drafts the alerts; holds stay rule-based."]],
      stack: ["Convex", "React", "TypeScript", "Claude"],
      links: [["Devpost", "https://devpost.com/software/sidecall"]]
    },
    {
      id: "cube", side: "cs", show: "all tech",
      fig: "cube", figBiz: "", caption: "CUBE.IMU · balancing on a corner",
      figAlt: "Wireframe of a cube balancing on one corner with three reaction wheels, an IMU and an STM32F411",
      meta: "~/balancing-cube · With a partner",
      wip: true,
      title: "Reaction-Wheel Balancing Cube",
      params: [
        ["First prototype", "4 days", "Arduino"],
        ["Attitude filter", "500 Hz", "STM32F411 port, hardware-timed loop"],
        ["State-feedback control", "200 Hz", "STM32F411 port"]
      ],
      facts: [
        ["What it does", "A cube that balances on its corner using three reaction wheels, as a first step toward building a UAV from scratch."],
        ["My part", "I wrote the original Arduino control code (IMU reads, quaternion orientation math, PID loop); my partner did the CAD. Now redesigning the flywheel and brackets and learning PCB design."]
      ],
      stack: ["Arduino C++", "STM32", "IMU"],
      links: []
    }
  ],

  /* ---------- Experience (newest first) ---------- */
  experience: [
    {
      when: "2024 to 2026", side: "both", show: "all tech biz", tag: "CS × BBA",
      title: "Team Lead & Business Lead, FIRST Robotics Competition", org: "Bishop P. F. Reding CSS, Milton",
      bullets: [
        ["Raised over $100,000 alongside teammates for build, travel and competitions.", "all biz"],
        ["Ran a 12-student business team: sponsor outreach, cold-calling training and in-kind sponsorships.", "all biz"],
        ["Led the full team and directed development of the robot's autonomous driving routines for competition matches.", ""]
      ]
    },
    {
      when: "2025 to 2026", side: "bba", show: "all biz", tag: "BBA",
      title: "Social Media & Marketing Consultant", org: "Zebra Canada",
      bullets: [
        ["Analyzed audience segmentation, A/B test and return on ad spend data to sharpen ad targeting.", ""],
        ["Set up a marketing venture running Gen Z-focused campaigns for medium-to-large businesses.", ""]
      ]
    },
    {
      when: "2025", side: "bba", show: "all biz", tag: "BBA",
      title: "Policy & Communications Intern", org: "Office of the Member of Parliament, Milton",
      bullets: [
        ["Drafted an urgent federal budget request seeking $4M a year over five years.", ""],
        ["Researched the traffic, emissions and labour impacts of a contested CN logistics hub, and created 30+ social posts for constituents.", ""]
      ]
    },
    {
      when: "2021 to 2024", side: "both", show: "all biz", tag: "3rd Dan",
      title: "Taekwondo Instructor", org: "Top Level Taekwondo & Martial Arts Academy",
      bullets: [["Taught students aged 5 to 50, from one-on-one sessions to classes of about 30, including students with special needs.", ""]]
    }
  ],

  /* ---------- Leadership ---------- */
  leadership: [
    {
      when: "2024 to 2026", side: "bba", show: "", tag: "BBA",
      title: "Founder & President, Student Business & Finance Association", org: "Oakville and Milton",
      bullets: [
        ["Started an inter-school business association and grew it into multiple chapters of 30+ members.", ""],
        ["Directed a three-person leadership team running business and soft-skills workshops for Grade 9 and elementary students.", ""]
      ]
    },
    {
      when: "2024 to 2026", side: "bba", show: "", tag: "BBA",
      title: "Lead Senator & Human Rights Council Chair", org: "Halton Catholic District School Board Student Senate",
      bullets: [["Chaired the Human Rights & Equity Council for a 36,000-student board and worked with 12+ senators to upgrade a board-wide special education program.", ""]]
    }
  ],

  /* ---------- Links (footer and contact) ---------- */
  socials: [
    ["GitHub", "https://github.com/ashwathram-prathap"],
    ["LinkedIn", "https://www.linkedin.com/in/ashwathram-prathap/"],
    ["X", "https://x.com/ashwaprathap"]
  ],
  channel: [
    ["TikTok", "https://www.tiktok.com/@ashwa.builds"],
    ["X", "https://x.com/ashwabuilds"],
    ["Instagram", "https://www.instagram.com/ashwa.builds/"],
    ["ashwa.builds@gmail.com", "mailto:ashwa.builds@gmail.com"]
  ],

  /* ---------- Competitions (small entries, newest first) ----------
     status: "Going", "Competed", "Award", or anything short */
  competitions: [
    { name: "UofTHacks 14", kind: "Hackathon", when: "Jan 2027", side: "cs", show: "all tech", status: "Going", note: "University of Toronto." },
    { name: "DeltaHacks 13", kind: "Hackathon", when: "Jan 2027", side: "cs", show: "all tech", status: "Going", note: "McMaster University." },
    { name: "Greenovation 2026", kind: "Case competition", when: "Nov 2026", side: "bba", show: "all biz", status: "Competed",
      note: "Laurier's Waterloo campus diverts 23% of its waste from landfill; Brantford diverts 72%. Our team of five pitched The Hawk Waste Games: six residences compete for six weeks, with lobby scoreboards and coaches at the bins, aiming for 33%. My role: operations and logistics lead. Didn't make finals.",
      links: [["Team post", "https://www.linkedin.com/feed/update/urn:li:ugcPost:7527483814252785665/"]] },
    { name: "Toronto Case Summit 2026", kind: "Case competition", side: "bba", show: "all biz", status: "Competed", when: "Nov 18, 2026", note: "64 teams, 237 competitors. The case: help a fictional North American bank win early-career customers with AI and digital banking, with AWS behind the technology. Our team of four proposed an AI banking assistant that automates routine money tasks, like moving part of each paycheque into investments, plus a rewards program toward a first home, measured by daily KPIs. Hosted by the Laurier Case Team, sponsored by TD, judged by AWS and TD. Didn't win.",
      links: [["Team post", "https://www.linkedin.com/feed/update/urn:li:activity:7527205402782982145/"]] },
    { name: "Cal Hacks 13.0", kind: "Hackathon", when: "Oct 2026", side: "both", show: "all tech biz", status: "Competed", note: "UC Berkeley. Built Sidecall with a team of four.", links: [["Sidecall", "#sidecall"]] },
    { name: "Pivot Hacks 2026", kind: "Hackathon", when: "2026", side: "cs", show: "all tech", status: "Award", note: "Built UniMate with a team of four in 12 hours. Two sponsor awards.", links: [["UniMate", "#unimate"]] }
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
    chapters: {
      cs: {
        kicker: "Engineering cluster · Waterloo CS",
        title: "An LLM inference engine, from scratch.",
        stats: [["22.3", " tok/s", "Qwen2.5-7B decode in 4-bit, using 4.09 GiB"], ["82%", "", "of llama.cpp's speed on byte-identical weights"], ["3.1x", "", "faster decode after a 4-bit GPU kernel fix"]],
        sub: "C++20 and Apple Metal, built by directing Codex agents. Logits match Hugging Face."
      },
      both: {
        kicker: "The fabric · where the two meet",
        title: "Deal research, built like software.",
        stats: [["40", "", "Canadian data centre projects sourced"], ["17", "", "deals mapped across 5 provinces"], ["567", "", "evidence rows, each tied to a verbatim source quote"]],
        sub: "A schema validator and 125 tests gate one build: an offline map site, an Excel workbook and a brief."
      },
      bba: {
        kicker: "Business cluster · Laurier BBA",
        title: "Money raised, policy drafted, teams run.",
        stats: [["$100K+", "", "raised alongside my FRC teammates"], ["$4M", "/yr", "federal budget request I drafted at an MP's office"], ["12", "", "students on the FRC business team I ran"]],
        sub: "Plus Gen Z marketing at Zebra Canada, and a business association I founded and grew into multiple chapters."
      }
    }
  }
};

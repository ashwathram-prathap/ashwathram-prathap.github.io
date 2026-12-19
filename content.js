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
      side: "both",
      show: "all tech biz",
      status: "Posting from January 2027",
      what: "My build-in-public channel: hard tech, explained quickly, plus conversations with people building things.",
      mine: "",
      tags: ["Content"],
      links: [["TikTok", "https://www.tiktok.com/@ashwa.builds"], ["X", "https://x.com/ashwabuilds"], ["Instagram", "https://www.instagram.com/ashwa.builds/"]]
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
    ["Instagram", "https://www.instagram.com/ashwa.builds/"]
  ]
};

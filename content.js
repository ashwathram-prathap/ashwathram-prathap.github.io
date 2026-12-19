/* Edit this file to update the portfolio. See UPDATING.md for the data formats.
   Shared facts live here so the figure, tour and text agree. */
(() => {
  const tracker = {
    url: "https://ashwathram.ca/dc-deal-tracker/site/",
    date: "30 Nov 2026",
    projects: 40,
    deals: 17,
    disclosed: 9,
    provinces: 5,
    rows: 567,
    sources: 53,
    tests: 125,
    record: "CAL-3",
    location: "Rocky View County, Alberta",
    operator: "eStruxture",
    computing: 70,
    design: 90,
    evidence: "P001 · E0005–E0007",
    source: "https://majorprojects.alberta.ca/details/eStruxture-CAL-3-Data-Centre/11416",
  };
  const engine = {
    model: "Qwen2.5-7B",
    precision: "4-bit",
    throughput: 22.3,
    memory: 4.09,
    relative: 82,
    before: 29,
    after: 97,
    speedup: 3.1,
  };
  const robotics = { students: 12, raised: "$100K+" };
  const term = "Summer 2027";
  const email = "prathapashwathram@gmail.com";
  const channel = [
    ["Instagram", "https://www.instagram.com/ashwa.builds/"],
    ["TikTok", "https://www.tiktok.com/@ashwa.builds"],
    ["X", "https://x.com/ashwabuilds"],
    ["Channel email", "mailto:ashwa.builds@gmail.com"],
  ];

  window.SITE = {
    email,
    term,
    tracker,
    engine,
    resumes: { all: "resume.pdf", tech: "resume.pdf", biz: "resume-business.pdf" },
    socials: [
      ["GitHub", "https://github.com/ashwathram-prathap"],
      ["LinkedIn", "https://www.linkedin.com/in/ashwathram-prathap/"],
      ["X", "https://x.com/ashwaprathap"],
    ],
    tour: [
      {
        id: "engine",
        label: "Engine",
        link: "See benchmark",
        caption: `${engine.model} decoded at ${engine.throughput} tokens/s in ${engine.precision}.`,
      },
      {
        id: "tracker",
        label: "Tracker",
        link: "See project",
        caption: `${tracker.record} allocates ${tracker.computing} MW to computing within a ${tracker.design} MW design.`,
      },
      {
        id: "frc",
        label: "Robotics",
        link: "See role",
        caption: `I led ${robotics.students} business students. Our team raised ${robotics.raised}.`,
      },
    ],
    // The selected audience changes order and emphasis. It never hides a project.
    first: {
      all: ["tracker", "engine", "cube"],
      tech: ["engine", "cube", "tracker"],
      biz: ["tracker", "sidecall", "engine"],
    },
    projects: [
      {
        id: "tracker",
        title: "Canadian Data Centre Deal Tracker",
        visual: "tracker",
        kind: "Research tool",
        tools: "Python, pytest, JavaScript",
        intro: "Look up a Canadian data centre, see who backs it and trace each figure to a source.",
        biz: `Only ${tracker.disclosed} of the ${tracker.deals} deals in this snapshot disclose a value. I keep the unknowns visible so they never get counted as zero.`,
        tech: "I built a Python checker that ties each value in the dataset to a quotation from a source page.",
        role: `I used Codex to build a tracker covering ${tracker.projects} projects and ${tracker.deals} deals across ${tracker.provinces} provinces.`,
        links: [["Open the tracker", tracker.url]],
        details: [
          "How I checked the data",
          `The Python checker matches ${tracker.rows} evidence rows to quotations from ${tracker.sources} source pages. A schema validator and ${tracker.tests} tests run before the build produces an offline map, Excel workbook and company brief.`,
          `Only ${tracker.disclosed} of ${tracker.deals} deals in the ${tracker.date} snapshot include a disclosed value. Missing figures stay blank.`,
        ],
      },
      {
        id: "engine",
        title: "LLM Inference Engine",
        visual: "engine",
        kind: "Systems",
        tools: "C++20, Apple Metal",
        intro: `My MacBook decoded ${engine.model} at ${engine.throughput} tokens/s using ${engine.precision} weights and ${engine.memory} GiB of memory.`,
        role: `I directed Codex agents to build the engine from scratch. It reached ${engine.relative}% of llama.cpp’s throughput on byte-identical weights.`,
        details: [
          "Benchmark conditions",
          `I measured decode throughput for the ${engine.precision} version of ${engine.model} on my MacBook. The comparison uses the same weights in both engines. The bandwidth figure measures the rate of reading weights. Decode speed measures the rate of generating new tokens.`,
          "The engine also runs GPT-2 and Qwen2.5-0.5B. It includes a BPE tokenizer, KV cache, grouped-query attention and quantised Metal kernels.",
        ],
      },
      {
        id: "cube",
        title: "Reaction-Wheel Balancing Cube",
        visual: "cube",
        kind: "In progress",
        tools: "Arduino C++, STM32",
        intro:
          "My partner and I are building a cube that uses three reaction wheels to balance on a corner. Our first Arduino prototype took four days.",
        role: "I wrote the IMU reads, quaternion orientation maths and PID loop. My partner handled the CAD.",
        details: [
          "What I’m working on",
          "I’m porting the controller to an STM32F411, redesigning the flywheel and brackets, and learning PCB design. The longer-term goal is to build a UAV from scratch.",
        ],
      },
      {
        id: "unimate",
        title: "UniMate",
        kind: "Pivot Hacks 2026",
        intro:
          "I co-led our four-person team and built the Chrome extension for a voice planner in 12 hours. We cut plan generation from 28 seconds to 4 and won Best Use of Snowflake and Best Use of Backboard.io.",
        details: [
          "Inside the planner",
          "The app turns spoken tasks and constraints into three priorities. A deterministic fallback keeps the ranking usable. We used TypeScript, Node.js, Snowflake Cortex and ElevenLabs.",
        ],
        links: [["UniMate on Devpost", "https://devpost.com/software/unimate-iu6ye8"]],
      },
      {
        id: "sidecall",
        title: "Sidecall",
        kind: "Cal Hacks 13.0",
        intro:
          "Our team of four built a tool to flag companies that share a compromised vendor login. Rules put payments on hold until a controller verifies them. Claude drafts the alerts.",
        details: [
          "Test results",
          "Across 18 test scenarios we recorded zero misses and zero false holds. In a separate stress test, the report covered 304 payments across 303 companies in about 1.4 seconds.",
          "Built at UC Berkeley with Convex, React and TypeScript.",
        ],
        links: [["Sidecall on Devpost", "https://devpost.com/software/sidecall"]],
      },
      {
        id: "careeros",
        title: "Claude Career OS",
        kind: "Open source",
        intro:
          "My co-op tracker needs evidence, like a confirmation email, before it marks an application as submitted. Claude drafts messages. I send them.",
        details: [
          "How it works",
          "I published the template I use for my own search. Each chat writes dated updates and a daily merge refreshes the shared dashboard that the other chats read.",
        ],
        links: [["Get the template", "https://github.com/ashwathram-prathap/claude-career-os"]],
      },
    ],
    experience: [
      {
        id: "frc",
        date: "2024–26",
        title: "FIRST Robotics Competition",
        role: "Team Lead & Business Lead · Bishop P. F. Reding CSS",
        text: `I led a ${robotics.students}-student business team and directed work on autonomous driving. My teammates and I raised ${robotics.raised} for the robot, travel and competitions.`,
        biz: `My teammates and I raised ${robotics.raised} for the robot, travel and competitions. I led ${robotics.students} students in sponsor outreach and directed work on autonomous driving.`,
      },
      {
        id: "zebra",
        date: "2025–26",
        title: "Zebra Canada",
        role: "Social Media & Marketing Consultant",
        text: "I analysed audience segments, A/B tests and return on ad spend to guide ad targeting. I also set up a venture running campaigns for Gen Z audiences.",
      },
      {
        id: "policy",
        date: "2025",
        title: "Office of the Member of Parliament, Milton",
        role: "Policy & Communications Intern",
        text: "I drafted a federal budget request for $4 million a year over five years. I also researched the traffic, emissions and labour impact of a proposed CN logistics hub and created 30+ posts for constituents.",
      },
      {
        id: "teaching",
        date: "2021–24",
        title: "Top Level Taekwondo & Martial Arts Academy",
        role: "Taekwondo Instructor",
        text: "I taught students aged 5 to 50, from one-on-one sessions to classes of about 30, including students with special needs.",
      },
    ],
    leadership: [
      {
        id: "sbafa",
        date: "2024–26",
        title: "Student Business & Finance Association",
        role: "Founder & President",
        text: "I grew the association to 30+ members across multiple chapters in Oakville and Milton. I led a team of three running workshops for younger students.",
      },
      {
        id: "senate",
        date: "2024–26",
        title: "Halton Catholic District School Board Student Senate",
        role: "Lead Senator & Human Rights Council Chair",
        text: "I chaired the Human Rights & Equity Council and worked with 12+ senators to improve a board-wide special education program.",
      },
    ],
    building: [
      {
        id: "market-sim",
        title: "market-sim",
        role: "In progress",
        text: "I’m writing the C++ order book and matching engine for a market-making simulator. Caleb Drapeau is building the Python pricing, hedging and risk models.",
        links: [["View the repository", "https://github.com/ashwathram-prathap/market-sim"]],
      },
      {
        id: "dibs",
        title: "Dibs",
        role: "Live",
        text: "Every night at 9 PM ET, a category opens. Once you claim an answer, nobody else in the world can take it. I built the game in 72 hours with Codex and Claude.",
        links: [["Play Dibs", "https://dibs.here/"]],
      },
      {
        id: "channel",
        title: "ashwa.builds",
        role: "Video",
        text: "I’m testing a Lua bridge that lets Claude edit footage in DaVinci Resolve. Whisper and FFmpeg prepare the clips, and I review every cut.",
        links: channel,
      },
    ],
    competitions: [
      {
        date: "2026",
        title: "Pivot Hacks",
        text: "Two sponsor awards for UniMate, our voice planner.",
        links: [["UniMate", "#unimate"]],
      },
      {
        date: "Oct 2026",
        title: "Cal Hacks 13.0",
        text: "Our team built Sidecall at UC Berkeley.",
        links: [["Sidecall", "#sidecall"]],
      },
      {
        date: "Nov 2026",
        title: "Greenovation",
        text: "I led logistics for a proposal to have six residences compete over six weeks. Our goal was to raise waste diversion from 23% to 33%.",
        links: [["Team post", "https://www.linkedin.com/feed/update/urn:li:ugcPost:7527483814252785665/"]],
      },
      {
        date: "Nov 2026",
        title: "Toronto Case Summit",
        text: "Our team proposed a banking assistant that could invest part of each paycheque and reward saving for a first home.",
        links: [["Team post", "https://www.linkedin.com/feed/update/urn:li:activity:7527205402782982145/"]],
      },
      { date: "Jan 2027", until: "2027-01-31", title: "Planned", text: "UofTHacks 14 and DeltaHacks 13." },
    ],
  };
})();

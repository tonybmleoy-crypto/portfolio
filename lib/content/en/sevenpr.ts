import { CaseStudy } from "@/lib/types";

export const sevenpr: CaseStudy = {
  slug: "7pr",
  title: "The investor journey and design system at 7 PRUDOV DEV",
  subtitle:
    "On the 7 Prudov Investments platform, users signed up, picked real-estate assets, invested in them and tracked their portfolio on a dashboard.",
  coverImage: "/images/7pr/hero-v3.png",
  coverWidth: 3840,
  coverHeight: 2266,
  coverVideo: {
    mp4: "/images/7pr/hero-transactions-v4.mp4",
    webm: "/images/7pr/hero-transactions-v4.webm",
    width: 1920,
    height: 1210,
  },
  brief: {
    problem: "An investment platform needed the investor journey from sign-up to portfolio tracking built from scratch, with its business logic left untouched.",
    did: "I designed sign-up, the asset catalog with comparable parameters and the portfolio dashboard, and built a 40+ component UI kit. I worked in a pair with a second designer.",
    result: "The interface has 18% fewer unique elements, and developers build new screens about 30% faster.",
  },
  sections: [
    { type: "chapter", title: "Context" },
    {
      type: "text",
      heading: "The core task",
      body: [
        "Design the key flows from scratch, bring the screens under one logic and make navigation clearer, staying inside the spec and business logic.",
      ],
    },
    {
      type: "text",
      heading: "My role in the project",
      body: [
        "I was the product designer and owned:",
        "building and evolving the design system;",
        "designing key flows from scratch: registration, dashboards, and part of the property screens;",
        "pairing with another designer to keep the interfaces consistent;",
        "following the spec and business logic while designing.",
        "I also agreed decisions with engineering and made sure the interface could grow with the platform.",
      ],
    },
    {
      type: "text",
      heading: "Framing the task",
      body: [
        "Context: a web platform for real-estate investing with a given business logic and set of user scenarios.",
        "Problem: with no visual system, each screen looked different. Users struggled to read key scenarios, and development slowed down.",
        "Constraints: screens built from scratch, paths and business scenarios fixed by the spec, a pair with another designer, and an interface that had to grow with the platform.",
        "Design task: make the scenarios clear without touching the logic, put key actions and data first, and give the team a base to grow the product on.",
        "Success criteria: screens that look and behave by one set of rules, clear navigation and hierarchy, and less visual noise.",
      ],
    },
    { type: "chapter", title: "Research" },
    {
      type: "text",
      heading: "Discovery",
      body: [
        "Before drawing screens, I ran research to understand the product's context and users.",
      ],
    },
    {
      type: "insight",
      label: "Key insight",
      body: "Users see real-estate investing as a serious step. I showed reliability through screen structure and predictable element behavior, without loud claims in the copy.",
    },
    {
      type: "numbered",
      items: [
        {
          number: "1",
          title: "Spec and business-logic audit",
          body: "I read the spec as a map of constraints and noted contradictions and gaps in the logic. Design work trips over those first.",
        },
        {
          number: "2",
          title: "Internal data analysis",
          body: "There wasn't much data, but it pointed to three problem areas: registration, the dashboard and the property catalog. The key scenarios run through them.",
        },
        {
          number: "3",
          title: "User interviews",
          body: "In a few in-depth interviews I gauged how well the audience knew finance and how they felt about risk.",
        },
        {
          number: "4",
          title: "Sync with engineering",
          body: "Engineering and I wrote down the technical constraints early and saved several iterations later.",
        },
      ],
    },
    { type: "chapter", title: "Decisions" },
    {
      type: "text",
      tone: "decision",
      heading: "Design system and UI kit",
      body: [
        "I started with the design system:",
        "Assembled a UI kit of 40+ components: buttons, input fields, property cards, tables, navigation elements.",
        "Built Figma components with variants, so layouts update in one place.",
        "Added color tokens for different component states: success, error, warning.",
        "Wrote component guidelines: spacing, typography, colors and states.",
      ],
    },
    {
      type: "image",
      src: "/images/7pr/ui-kit-v2.png",
      alt: "7 Prudov dev design system UI kit",
      width: 3840,
      height: 1690,
      shadow: true,
      flush: true,
    },
    {
      type: "highlight",
      label: "What I ran into",
      body: "The first versions of the components didn't line up: buttons of different sizes, fields that behaved differently. I took several iterations to bring them into one system. It took longer than I'd planned, and screens came together faster afterwards.",
    },
    {
      type: "text",
      tone: "decision",
      heading: "Key screens",
      body: [
        "Dashboard. I built the hierarchy so an investor sees the key KPIs at once and opens details on demand. Cards split the information into blocks, and the main numbers fit without scrolling.",
      ],
    },
    {
      type: "image",
      src: "/images/7pr/dashboard-v3.png",
      alt: "7 Prudov dev dashboard — balance and stats",
      width: 3840,
      height: 2482,
      shadow: true,
      flush: true,
    },
    {
      type: "image",
      src: "/images/7pr/dashboard-02-v3.png",
      alt: "7 Prudov dev dashboard — summary and yield charts",
      width: 3840,
      height: 2788,
      shadow: true,
      flush: true,
    },
    {
      type: "image",
      src: "/images/7pr/dashboard-03-v3.png",
      alt: "7 Prudov dev dashboard — transactions",
      width: 3840,
      height: 2418,
      shadow: true,
      flush: true,
    },
    {
      type: "text",
      tone: "decision",
      body: [
        "Property catalog. Here an investor compares assets and chooses where to put money. I put yield, entry threshold and term at the front of each card. Filters keep your place in the list.",
      ],
    },
    {
      type: "image",
      src: "/images/7pr/hero-v3.png",
      alt: "7 Prudov dev property detail card",
      width: 3840,
      height: 2266,
      shadow: true,
      flush: true,
    },
    {
      type: "image",
      src: "/images/7pr/catalog-v3.png",
      alt: "7 Prudov dev property catalog",
      width: 3840,
      height: 2788,
      shadow: true,
      flush: true,
    },
    { type: "chapter", title: "Outcome" },
    {
      type: "image",
      src: "/images/7pr/results.png",
      alt: "7 Prudov dev design system results",
    },
    {
      type: "text",
      heading: "Results",
      body: [
        "I cut unique interface elements by 18% by removing duplicates and inconsistent patterns. Design reviews went faster, and the product got cheaper to maintain.",
        "QA found fewer gaps between design and build, because every screen used the same components.",
        "The team builds new modules from the design-system library.",
        "Developers build new screens about 30% faster and ask 1–2 questions per screen instead of 5–7.",
      ],
    },
    {
      type: "stats",
      items: [
        { value: "−18%", label: "Unique interface elements" },
        { value: "QA ↓", label: "Fewer discrepancies at QA" },
        { value: "+30%", label: "Faster to build new screens" },
        { value: "1–2", label: "Questions per screen, down from 5–7" },
      ],
    },
    {
      type: "text",
      heading: "Reflection",
      body: [
        "With little data, I lean on proven principles, iterate fast and write decisions down so I can revisit them when more data arrives.",
        "Without a shared design system, a team renegotiates the same things over and over. Talking to engineering at the start paid me back on every later iteration.",
      ],
    },
  ],
};

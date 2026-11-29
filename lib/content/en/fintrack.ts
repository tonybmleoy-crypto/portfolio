import { CaseStudy } from "@/lib/types";

export const fintrack: CaseStudy = {
  slug: "fintrack",
  title: "Redesigning the key screens of the FinTrack app",
  subtitle:
    "The team asked me to run research, test the interfaces and propose improvements. I went further and redesigned the key screens.",
  coverImage: "/images/fintrack/hero-promo.gif",
  coverWidth: 1005,
  coverHeight: 2037,
  coverPlain: true,
  coverSide: true,
  brief: {
    problem: "The team built the budget tracker's first screens on a hunch: an overloaded dashboard, no main action, numbers without context. The startup was about to show it to investors.",
    did: "I ran 8 in-depth interviews and a competitor benchmark, redesigned the home, statistics and savings-goal screens, and added logging an expense from the lock screen.",
    result: "In the follow-up test, key tasks got 40% faster and 85% of participants added an expense without trouble.",
  },
  sections: [
    { type: "chapter", title: "Context" },
    {
      type: "lead",
      body: "A startup was building a personal budgeting app. When I joined, the team had already put together the first screens fast and without research. They felt something was off and couldn't name it.",
    },
    {
      type: "list",
      heading: "My role in the project",
      intro: "I was the product designer and owned five things:",
      items: [
        "Auditing the existing screens for overload and unclear scenarios.",
        "Competitive analysis: what worked in other fintech apps.",
        "UX design: the user's path through the app.",
        "UI design: the visual style and key screens for pitches and tests.",
        "Usability testing: scenario tests with people from the target audience.",
      ],
    },
    {
      type: "list",
      heading: "Framing the task",
      items: [
        "Build a clear interface the team could show investors.",
        "Set up a basic UX flow: how a user moves through the app and completes key tasks.",
        "Make the app clearer and more appealing than competitors.",
        "Test hypotheses with users and fix what failed before launch.",
        "Prepare the product for the first usability tests with potential users.",
        "Give the team a base for development and fundraising.",
      ],
    },
    {
      type: "text",
      heading: "Problems I ran into at the start",
      body: [
        "The product had no analytics, so I relied on UX tests and interviews.",
        "Time was short: the team had to show investors progress soon.",
      ],
    },
    { type: "chapter", title: "Research" },
    {
      type: "text",
      heading: "Research and getting started",
      body: [
        "I started with the prototype. I walked through the key scenarios as a user and logged problems before the interviews, so I wouldn't steer the conversations toward my own guesses.",
      ],
    },
    {
      type: "image",
      src: "/images/fintrack/before-after.png",
      alt: "FinTrack — before and after redesign screens",
      width: 5600,
      height: 2392,
      shadow: true,
      flush: true,
    },
    {
      type: "numbered",
      heading: "Three systemic problems I saw right away",
      style: "cards",
      items: [
        {
          number: "01",
          title: "No primary CTA",
          body: "You land on the home screen and don't know what to do. The add-expense button hides in the bottom navigation with no emphasis.",
        },
        {
          number: "02",
          title: "Overloaded dashboard",
          body: "One screen holds 8+ metrics with no priority: balance, expenses, income, goals, history. You don't know where to look.",
        },
        {
          number: "03",
          title: "Numbers without context",
          body: "You see a ₽47,000 balance and can't tell whether you're fine or should cut back.",
        },
      ],
    },
    {
      type: "text",
      heading: "User interviews",
      body: [
        "I ran 8 in-depth interviews through Pathway with people aged 24–36 who had tried budgeting or wanted to start. Each took 40–50 minutes. For the first 20 I kept the interface hidden and listened to their experience and habits.",
      ],
    },
    {
      type: "text",
      tone: "research",
      heading: "Key insights from the interviews",
      body: [
        "People want to stop worrying about money. Keeping a budget for its own sake bores them.",
        "More than half the participants had dropped finance apps over a hard start: long onboarding and mandatory categories. They quit before the app did anything for them.",
        "Participants wanted the trend over the exact amount. \"Spending more than usual\" or \"within budget\" told them more than \"₽47,382.\"",
      ],
    },
    {
      type: "quote",
      text: "I don't want spreadsheets. I just want to open my phone and know: am I okay, or should I slow down?",
      author: "Maria, 29, marketer",
    },
    {
      type: "quote",
      text: "I tried ZenMoney — quit after two weeks. Too much to configure. Easier to just not track anything.",
      author: "Dmitry, 32, developer",
    },
    {
      type: "quote",
      text: "If I have to set something up on first launch, I'll close the app and never come back. I don't have time to figure it out.",
      author: "Anna, 27, designer",
    },
    {
      type: "text",
      body: [
        "I built user flows and picked the prototype-test metrics up front: time to first expense (TTFE), number of steps, button visibility, and participants' own rating of ease.",
        "In parallel I benchmarked ZenMoney, Monetal and CoinKeeper and noted the patterns that worked for them: one clear main button, quick add, 2–3 metrics on the dashboard, and goal progress as an indicator.",
      ],
    },
    {
      type: "image",
      src: "/images/fintrack/user-flow.png",
      alt: "FinTrack user flow",
      caption: "User flow: the path from the first screen to saving an expense",
    },
    { type: "chapter", title: "Decisions" },
    {
      type: "imageGrid",
      images: [
        { src: "/images/fintrack/analytics-bar.jpg", alt: "FinTrack statistics screen with a daily chart", width: 644, height: 734 },
        { src: "/images/fintrack/analytics-gauge.jpg", alt: "FinTrack statistics screen with a budget gauge", width: 644, height: 734 },
      ],
    },
    {
      type: "text",
      tone: "decision",
      body: [
        "On the \"Statistics\" screen, the header and the \"Expenses\" filter set the context, and I put the key amount in the center so you read it first.",
        "The \"Top categories\" cards put an icon next to each amount, so you compare categories at a glance.",
        "The home screen answers one question: how much money you have right now. A large balance in the center answers it in a second.",
      ],
    },
    {
      type: "imageGrid",
      images: [
        { src: "/images/fintrack/home-balance-1.png", alt: "FinTrack home screen with total balance", width: 644, height: 734 },
        { src: "/images/fintrack/home-balance-2.jpg", alt: "FinTrack home screen, recent transactions", width: 644, height: 734 },
      ],
    },
    {
      type: "text",
      tone: "decision",
      body: [
        "The recent-transactions list lets you check that everything was recorded right.",
        "I moved the most frequent scenarios into a quick-actions block. Daily users save the most steps there.",
      ],
    },
    {
      type: "imageGrid",
      images: [
        { src: "/images/fintrack/goals-single.jpg", alt: "FinTrack goal screen, single goal", width: 644, height: 734 },
        { src: "/images/fintrack/goals-double.jpg", alt: "FinTrack goals screen, multiple goals", width: 644, height: 734 },
      ],
    },
    {
      type: "insight",
      label: "Insight",
      body: "In the interviews, people said they gave up saving: the number on the account grew, yet they didn't feel any closer to the goal.",
    },
    {
      type: "text",
      tone: "decision",
      body: [
        "The progress bar leans on the Zeigarnik effect: you want to finish what you've started. The amount next to it shows how much is left.",
        "In testing, participants with the progress bar called their goal \"achievable\" twice as often as those who only saw a number.",
      ],
    },
    {
      type: "text",
      tone: "decision",
      heading: "Lock screen",
      body: [
        "On the lock screen the phone is already in your hand and you haven't opened another app yet. I kept the flow to a minimum: a description field, a category list, and autosave with a loader.",
        "An undo button in the toast removes the fear of a wrong entry: you have 3–4 seconds to change your mind.",
        "In testing, participants with this flow forgot to log 1–2 expenses a week instead of 4–5.",
      ],
    },
    {
      type: "imageGrid",
      images: [
        { src: "/images/fintrack/lock-description.jpg", alt: "FinTrack lock screen, description field", width: 644, height: 734 },
        { src: "/images/fintrack/lock-category.jpg", alt: "FinTrack lock screen, category list", width: 644, height: 734 },
      ],
    },
    {
      type: "imageGrid",
      images: [
        { src: "/images/fintrack/lock-loading.jpg", alt: "FinTrack lock screen, autosave with loader", width: 644, height: 734 },
        { src: "/images/fintrack/lock-undo.jpg", alt: "FinTrack lock screen, undo toast", width: 644, height: 734 },
      ],
    },
    {
      type: "text",
      heading: "Final shots",
      body: [],
    },
    {
      type: "imageGrid",
      images: [
        { src: "/images/fintrack/home-balance-1.png", alt: "Final shot: FinTrack home screen", width: 644, height: 734 },
        { src: "/images/fintrack/analytics-bar.jpg", alt: "Final shot: FinTrack statistics", width: 644, height: 734 },
        { src: "/images/fintrack/goals-single.jpg", alt: "Final shot: FinTrack goal", width: 644, height: 734 },
        { src: "/images/fintrack/lock-undo.jpg", alt: "Final shot: FinTrack lock screen", width: 644, height: 734 },
      ],
    },
    { type: "chapter", title: "Outcome" },
    {
      type: "text",
      heading: "Testing",
      body: [
        "After the redesign I reran the same scenarios. 85% of participants added an expense without trouble, and 90% called the interface cleaner and clearer.",
        "Participants finished key scenarios 40% faster on average. They opened the analytics screen 75% more often, including when their money was fine.",
      ],
    },
    {
      type: "stats",
      items: [
        { value: "−40%", label: "Time to complete scenarios" },
        { value: "85%", label: "Completion rate for \"add expense\"" },
        { value: "90%", label: "Rated the interface as clear" },
        { value: "+75%", label: "Growth in analytics engagement" },
      ],
    },
    {
      type: "text",
      heading: "What I'd do next",
      body: [
        "The concept is ready to pitch and for first-round testing.",
        "Next I'd take on onboarding, the critical flow we never tested. The main open hypothesis is about activation rate: a first expense within 24 hours.",
      ],
    },
    {
      type: "numbered",
      items: [
        {
          number: "1",
          title: "Analytics and baseline metrics",
          body: "Wire up Amplitude, track activation rate, D1/D7/D30 retention, and feature adoption.",
        },
        {
          number: "2",
          title: "Onboarding sprint",
          body: "A/B test copy tone and step order. Goal: a first expense within 24 hours of install.",
        },
        {
          number: "3",
          title: "Smart categorization sprint",
          body: "The app picks a category from the description, so logging expenses every day takes less effort.",
        },
        {
          number: "4",
          title: "Personalization sprint",
          body: "Widgets and a configurable dashboard for users with more than 1 month of history.",
        },
      ],
    },
  ],
};

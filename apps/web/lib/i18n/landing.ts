export type LandingLocale = "en" | "da";

export interface LandingCopy {
  nav: {
    features: string;
    howItWorks: string;
    models: string;
    useCases: string;
    openChat: string;
    getStarted: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    startBuilding: string;
    seeFeatures: string;
    demoTitle: string;
    demoUser: string;
    demoDone: string;
  };
  features: {
    heading: string;
    subheading: string;
    items: Array<{ title: string; desc: string }>;
  };
  howItWorks: {
    heading: string;
    subheading: string;
    steps: Array<{ title: string; desc: string }>;
  };
  models: {
    heading: string;
    subheading: string;
  };
  useCases: {
    heading: string;
    subheading: string;
    items: Array<{ title: string; examples: string }>;
  };
  cta: {
    heading: string;
    subheading: string;
    launchChat: string;
    cliHint: string;
  };
  footer: {
    tagline: string;
    product: string;
    build: string;
    chat: string;
    features: string;
    models: string;
    useCases: string;
    howItWorks: string;
    disclaimer: string;
  };
}

export const LANDING_COPY: Record<LandingLocale, LandingCopy> = {
  en: {
    nav: {
      features: "Features",
      howItWorks: "How it works",
      models: "Models",
      useCases: "Use cases",
      openChat: "Open Chat",
      getStarted: "Get Started",
    },
    hero: {
      badge: "Frontier AI · 16+ tools",
      titleLine1: "Your AI coding agent",
      titleLine2: "that actually builds things",
      subtitle:
        "Shadow Agent reads, writes, and runs code. Build full-stack apps, games, APIs, and scripts — from a single chat. Multi-model. File uploads. Real tools.",
      startBuilding: "Start building →",
      seeFeatures: "See features",
      demoTitle: "Shadow Agent — Chat",
      demoUser: "Build me a todo app with React and local storage",
      demoDone: "Done! Your todo app is ready in workspace/my-todo-app/",
    },
    features: {
      heading: "Everything a coding agent needs",
      subheading:
        "Not just chat — Shadow Agent acts on your codebase with real tools, like having a senior developer in your browser.",
      items: [
        {
          title: "16+ coding tools",
          desc: "Read, write, edit, delete, copy files. Run shell commands. Grep, glob, git, and web fetch.",
        },
        {
          title: "Intelligent model routing",
          desc: "Auto-picks the best model and thinking level for each task — or choose manually anytime.",
        },
        {
          title: "Project scaffolding",
          desc: "Instant templates for React, FastAPI, Express, games, and web apps. From zero to running in minutes.",
        },
        {
          title: "File uploads",
          desc: "Drop files into chat. Shadow Agent reads, analyzes, and refactors your code in the workspace.",
        },
        {
          title: "Agent loop",
          desc: "Multi-step reasoning with up to 50 tool calls per request. Plans, executes, verifies, and fixes.",
        },
        {
          title: "Web research",
          desc: "Fetches documentation and URLs from the web to implement features with up-to-date knowledge.",
        },
      ],
    },
    howItWorks: {
      heading: "How it works",
      subheading: "Three steps from idea to running code.",
      steps: [
        {
          title: "Describe what you want",
          desc: "Tell Shadow Agent in plain language — Danish or English. Upload files if you have existing code.",
        },
        {
          title: "Agent plans & executes",
          desc: "It analyzes your workspace, picks tools, writes code, runs commands, and iterates until it works.",
        },
        {
          title: "Get working results",
          desc: "Projects land in your workspace folder — ready to open, run, and deploy. With clear instructions.",
        },
      ],
    },
    models: {
      heading: "Choose your model",
      subheading:
        "Pick from the latest frontier models — or let Auto routing pick the best one per task.",
    },
    useCases: {
      heading: "Built for builders",
      subheading: "Whatever you are making, Shadow Agent meets you there.",
      items: [
        {
          title: "Web apps & sites",
          examples: "Landing pages, dashboards, todo apps, portfolios",
        },
        {
          title: "Games",
          examples: "Snake, platformers, puzzles — HTML5 canvas",
        },
        {
          title: "APIs & backends",
          examples: "Express, FastAPI, REST CRUD, auth stubs",
        },
        {
          title: "Scripts & automation",
          examples: "Node.js, Python, file processing, CLI tools",
        },
        {
          title: "Debug & refactor",
          examples: "Fix bugs, improve code, add tests",
        },
        {
          title: "Research & learn",
          examples: "Fetch docs, explain code, implement tutorials",
        },
      ],
    },
    cta: {
      heading: "Ready to build with Shadow Agent?",
      subheading:
        "Open the chat, pick a model, and describe your project. It handles the rest.",
      launchChat: "Launch Chat →",
      cliHint: "Or use CLI:",
    },
    footer: {
      tagline: "Your autonomous AI coding agent — built to ship.",
      product: "Product",
      build: "Build",
      chat: "Chat",
      features: "Features",
      models: "Models",
      useCases: "Use cases",
      howItWorks: "How it works",
      disclaimer: "Verify generated code before production use.",
    },
  },
  da: {
    nav: {
      features: "Funktioner",
      howItWorks: "Sådan virker det",
      models: "Modeller",
      useCases: "Use cases",
      openChat: "Åbn chat",
      getStarted: "Kom i gang",
    },
    hero: {
      badge: "Frontier AI · 16+ værktøjer",
      titleLine1: "Din AI-kodeagent",
      titleLine2: "der faktisk bygger ting",
      subtitle:
        "Shadow Agent læser, skriver og kører kode. Byg full-stack apps, spil, API'er og scripts — fra én chat. Multi-model. Fil-upload. Rigtige værktøjer.",
      startBuilding: "Begynd at bygge →",
      seeFeatures: "Se funktioner",
      demoTitle: "Shadow Agent — Chat",
      demoUser: "Byg en todo-app med React og local storage",
      demoDone: "Færdig! Din todo-app ligger i workspace/my-todo-app/",
    },
    features: {
      heading: "Alt en kodeagent har brug for",
      subheading:
        "Ikke bare chat — Shadow Agent arbejder i din codebase med rigtige værktøjer, som en senior udvikler i browseren.",
      items: [
        {
          title: "16+ kodeværktøjer",
          desc: "Læs, skriv, rediger, slet og kopier filer. Kør shell-kommandoer. Grep, glob, git og web fetch.",
        },
        {
          title: "Intelligent model-routing",
          desc: "Vælger automatisk den bedste model og tænkeniveau til hver opgave — eller vælg manuelt.",
        },
        {
          title: "Projekt-scaffolding",
          desc: "Skabeloner til React, FastAPI, Express, spil og webapps. Fra nul til kørende på få minutter.",
        },
        {
          title: "Fil-upload",
          desc: "Slip filer i chatten. Shadow Agent læser, analyserer og refaktorerer din kode i workspace.",
        },
        {
          title: "Agent-loop",
          desc: "Multi-step reasoning med op til 50 tool calls pr. request. Planlægger, udfører, verificerer og retter.",
        },
        {
          title: "Web-research",
          desc: "Henter dokumentation og URLs fra nettet for at implementere med opdateret viden.",
        },
      ],
    },
    howItWorks: {
      heading: "Sådan virker det",
      subheading: "Tre trin fra idé til kørende kode.",
      steps: [
        {
          title: "Beskriv hvad du vil have",
          desc: "Fortæl Shadow Agent på almindeligt dansk eller engelsk. Upload filer hvis du har eksisterende kode.",
        },
        {
          title: "Agenten planlægger og udfører",
          desc: "Den analyserer workspace, vælger værktøjer, skriver kode, kører kommandoer og itererer til det virker.",
        },
        {
          title: "Få resultater der virker",
          desc: "Projekter lander i din workspace-mappe — klar til at åbne, køre og deploye. Med klare instruktioner.",
        },
      ],
    },
    models: {
      heading: "Vælg din model",
      subheading:
        "Vælg mellem de nyeste frontier-modeller — eller lad Auto routing vælge den bedste pr. opgave.",
    },
    useCases: {
      heading: "Bygget til makers",
      subheading: "Uanset hvad du laver, møder Shadow Agent dig dér.",
      items: [
        {
          title: "Webapps & sites",
          examples: "Landing pages, dashboards, todo-apps, porteføljer",
        },
        {
          title: "Spil",
          examples: "Snake, platformers, puzzles — HTML5 canvas",
        },
        {
          title: "API'er & backends",
          examples: "Express, FastAPI, REST CRUD, auth stubs",
        },
        {
          title: "Scripts & automation",
          examples: "Node.js, Python, filbehandling, CLI-værktøjer",
        },
        {
          title: "Debug & refactor",
          examples: "Ret bugs, forbedr kode, tilføj tests",
        },
        {
          title: "Research & læring",
          examples: "Hent docs, forklar kode, implementer tutorials",
        },
      ],
    },
    cta: {
      heading: "Klar til at bygge med Shadow Agent?",
      subheading:
        "Åbn chatten, vælg en model, og beskriv dit projekt. Resten klarer den.",
      launchChat: "Start chat →",
      cliHint: "Eller brug CLI:",
    },
    footer: {
      tagline: "Din autonome AI-kodeagent — bygget til at shippe.",
      product: "Produkt",
      build: "Byg",
      chat: "Chat",
      features: "Funktioner",
      models: "Modeller",
      useCases: "Use cases",
      howItWorks: "Sådan virker det",
      disclaimer: "Verificer genereret kode før produktion.",
    },
  },
};

export function getLandingCopy(locale: LandingLocale): LandingCopy {
  return LANDING_COPY[locale];
}

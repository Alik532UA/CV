import type { Translations } from "../schema.ts";

/**
 * British English — the site's default, and the variety a European job market
 * expects (the site is a "CV", not a "resume"). American English lives in
 * `en-us.ts`, which is built from this file and only restates the words that
 * differ, so the two can never drift apart in content.
 */
export const en: Translations = {
    lastUpdate: "Last update: 18 November 2026",
    title: ["AQA Engineer", "AI Explorer", "Game Maker"],
    title_mobile: "AQA Engineer\nAI Explorer\nGame Maker",
    nav: {
        about: "About Me",
        experience: "Experience",
        education: "Education",
        skills: "Skills",
        projects: "Projects",
        additional: "Additional",
        contact: "Contact",
        bottom_nav_label: "Bottom Navigation"
    },
    hero: {
        greeting: "Hi! I'm Alik",
        description: "Automation QA Engineer and AI Integrator. I build scalable test frameworks, create web apps & games, and integrate AI systems (LLMs, STT, TTS, autonomous agents).",
        contactMe: "Get in Touch",
        downloadCV: "Download CV",
        emailCopied: "Email copied",
        openMailClient: "Open Mail Client"
    },
    about: {
        title: "About Me",
        location: "Odesa, Ukraine",
        content: "QA Automation Engineer with 5+ years of total QA experience (including 3+ years in AQA). I automate Web, Desktop (C#/WinAppDriver), and Mobile (Java/Appium/Playwright). As a developer, I built an ecosystem of 9 products, including MindStep (with 23 Playwright E2E tests) and a massive AI mod for Valheim. I actively leverage agentic AI tools (Claude Code, Gemini CLI, Antigravity IDE) to accelerate development and autotest creation.",
        hobbiesTitle: "Hobbies",
        philosophyTitle: "Core Engineering Principles",
        philosophyItems: {
            greenfield: "Greenfield & Solo QA Leadership: Hands-on experience establishing end-to-end QA processes and test automation from scratch without prior infrastructure.",
            dynamicTests: "Complex Dynamic Autotests: Writing advanced automated tests with dynamic data selection.",
            aiWorkflows: "AI-Driven Productivity: Integrating AI tools (Claude Code, Gemini CLI, Antigravity IDE) to accelerate test creation."
        }
    },
    experience: {
        title: "Work Experience",
        showNonIT: "Show non-IT experience",
        hideNonIT: "Hide non-IT experience",
        present: "present",
        companies: {
            theater_company: "Theatre School"
        },
        roles: {
            intellias_role: "Manual & Automation QA Engineer",
            absoft_role: "Manual QA Engineer",
            singree_role: "SEO Analyst",
            unicorn_role: "Video Editor",
            nutduet_role: "Video Editor & SDE",
            channel7_role: "Video Editor",
            krug_role: "Video Editor",
            theater_role: "Technical Support"
        },
        descriptions: {
            intellias_desc: "Web, Desktop, and Mobile application testing. Test automation (C#, Selenium, WinAppDriver, Appium). Investigating memory leaks and race conditions.",
            absoft_desc: "Device and mobile application testing for a video recorder",
            singree_desc: "Search engine optimisation and analysis.",
            unicorn_desc: "Video editing for YouTube channels.",
            nutduet_desc: "Editing events and stage performances.",
            channel7_desc: "Editing news broadcasts.",
            krug_desc: "Editing news broadcasts.",
            theater_desc: "Technical support for 100+ theatrical shows. Sound, lighting, console programming, video shooting and editing."
        }
    },
    education: {
        title: "Education",
        institutions: {
            polytech_name: "Odesa National Polytechnic University",
            theater_school_name: "Children's Theatre School"
        },
        descriptions: {
            polytech_desc: "Master's degree in Computer Systems and Networks, Institute of Computer Systems",
            theater_school_desc: "Theatre Department (2006-2012) // Music Department (2009-2013)"
        }
    },
    skills: {
        title: "Skills & Stack",
        showMore: "Show Specialised Skills",
        hideMore: "Hide Specialised Skills",
        platforms: {
            desktop: "Desktop app: C#, Selenium, WinAppDriver",
            web: "Web: C#, Selenium, Playwright",
            mobile: "Mobile app: Java, IntelliJ IDEA, Selenium, Appium Inspector, Appium Server"
        },
        categories: {
            ai: "AI & Agentic Workflows",
            it: "IT & Automation",
            design3d: "3D & Design",
            video: "Video & Media",
            tools: "Software & Tools"
        },
        items: {
            claudeCode: "Claude Code & CLI",
            geminiCli: "Gemini CLI & Studio",
            antigravityIde: "Antigravity IDE & CLI",
            cursor: "Cursor IDE",
            copilot: "GitHub Copilot",
            midjourney: "Midjourney",
            ai: "AI / LLM Integration",
            csharp: "C#",
            java: "Java",
            playwright: "Playwright",
            blender: "Blender",
            slicer: "Cura / Creality Slicer",
            printing: "3D Printing",
            godot: "Godot (GDScript)",
            premiere: "Premiere Pro",
            photoshop: "Photoshop",
            topaz: "Topaz AI",
            vmix: "vMix",
            jira: "Jira / Confluence",
            git: "Git",
            figma: "Figma",
            firebase: "Firebase"
        }
    },
    other: {
        highlights: "Highlights",
        iqLabel: "IQ",
        olympicsLabel: "Olympics",
        driverLabel: "Licence",
        title: "Additional Information",
        iq: "125 (Above Average)",
        olympics: "3rd place - 2016, All-Ukrainian Olympiad in Computer System Diagnostics",
        driver: "Driving Licence (since 2015)",
        languages: {
            title: "Languages",
            uk: "Ukrainian — Native",
            en: "English — A2 (Technical / AI Assisted)",
            ru: "Russian — Fluent"
        },
        hobbies: ["AI", "Video Games", "Design", "Scripting", "Board Games", "Mafia Game", "3D Printing"]
    },
    projects: {
        title: "Projects & Portfolio",
        featuredBadge: "Featured AI Showcase",
        categories: {
            all: "All Projects",
            games: "Games",
            apps: "Apps",
            websites: "Websites"
        },
        items: {
            and_dvergr: {
                title: "AndDvergrShallSpeakAI (Valheim AI Mod)",
                description: "Advanced AI modification for Valheim. Integrates LLMs (Gemini, Groq, OpenAI, Ollama), STT (Whisper), Edge TTS, and autonomous NPC agents (farmers, gatherers, repairers, courier ravens).",
                button: "Video Overview",
                tech: "C#, BepInEx, Gemini, Groq, OpenAI, Ollama, Edge TTS, Whisper STT"
            },
            mindstep: {
                title: "MindStep",
                description: "Strategic brain-training web game. Fully covered with 23 E2E Playwright autotests to ensure stability, regression quality, and performance.",
                button: "Play Game",
                tech: "Svelte 5, TypeScript, Playwright, Tailwind"
            },
            slovko: {
                title: "Slovko",
                description: "Cross-platform word-learning app & Wordle-style puzzle with personal statistics, user accounts, competitive leaderboard, and 7-language i18n support.",
                button: "Start Learning",
                tech: "Svelte 5, TypeScript, Firebase, i18n"
            },
            digitalworkshop: {
                title: "DigitalWorkshop",
                description: "Interactive Sea-themed showcase hub & portfolio portal uniting all web apps, games, and tools in a single responsive interface.",
                button: "Open Portal",
                tech: "SvelteKit 2, Svelte 5 (Runes), Vanilla CSS"
            },
            cv3d: {
                title: "3D CV Experience",
                description: "Interactive 3D CV game built from scratch on Godot 4. Explore the world, interact with objects, and discover easter eggs",
                button: "Launch 3D CV",
                tech: "Godot Engine, GDScript, 3D Graphics"
            },
            cv_web: {
                title: "Alik CV Web",
                description: "Interactive web portfolio website built with Svelte 5 featuring toast notifications, state persistence, and full i18n support.",
                button: "View Portfolio",
                tech: "Svelte 5, TypeScript, Toast System, i18n"
            },
            teatralo4ka: {
                title: "Teatralo4ka.odesa.ua",
                description: "Official website and admin portal for Odesa Theatre School featuring interactive widgets, dark ocean theme, and photo galleries.",
                button: "Visit Website",
                tech: "SvelteKit 2, Svelte 5, Firebase, CSS"
            },
            as5: {
                title: "Art School №5",
                description: "Official website for Odesa Art School №5 featuring multi-language support, news feeds, and responsive design.",
                button: "Visit Website",
                tech: "SvelteKit 2, Svelte 5, i18n, Static Adapter"
            },
            adoptananimal: {
                title: "Adopt an Animal",
                description: "Animal adoption site for an Odesa shelter: cat and dog profiles with filters, favourites, and an adoption application form.",
                button: "Visit Website",
                tech: "SvelteKit 2, Svelte 5, i18n, Static Adapter"
            },
            audioremote: {
                title: "AudioRemote",
                description: "Remote audio soundboard and real-time control system for schools and live events.",
                button: "Open app",
                tech: "SvelteKit 2, Svelte 5, Firebase, Tauri, Web Audio"
            },
            deviantblaze: {
                title: "Deviant Blaze",
                description: "Official interactive rock band web portal with in-browser studio piano, concert-grade VJ audio visualizer, and media player.",
                button: "Visit Website",
                tech: "Svelte 5 (Runes), Web Audio API, Canvas"
            },
            vetcrew: {
                title: "VetCrewGames",
                description: "Interactive gaming project supporting animal rescue initiatives and animal protection awareness.",
                button: "Open Project",
                tech: "Svelte 5, Web Games, CSS"
            }
        }
    },
    pdf_modal: {
        title: "Select PDF Version",
        ats: "ATS / RMS",
        dark: "Dark Theme",
        light: "Light Theme",
        previewAlt: "CV preview, {variant}"
    },
    ui: {
        skipToContent: "Skip to main content",
        background: "Background effect",
        backgroundOff: "Off",
        backgroundParticles: "Particles",
        backgroundWaves: "Waves",
        backgroundShapes: "Shapes",
        particleCount: "Particle count",
        waveLayers: "Wave layers",
        lineWidth: "Line width",
        theme: "Theme",
        themeLight: "Light theme",
        themeDark: "Dark theme",
        language: "Select language",
        languageSearch: "Search language…",
        profilePhoto: "Profile photo",
        filterProjects: "Filter projects",
        email: "Email",
        languageEmpty: "No languages found",
        pdfVersion: "PDF version",
        machineTranslated: "Machine-translated draft — pending native speaker review",
        copyReport: "Copy error report — version {version}"
    },
    common: {
        close: "Close",
        sound: "Sound"
    },
    scrollbar: {
        title: "Scrollbar",
        standard: "Standard",
        custom: "Author's",
        minimap: "Minimal Minimap",
        minimapFull: "Minimap",
        hold: "Scroll on hover"
    },
    errorPage: {
        notFoundTitle: "Page not found",
        notFoundText: "There is no such address here. The language code in the link may be misspelled.",
        genericTitle: "Something went wrong",
        genericText: "The page could not be displayed. Reloading usually helps.",
        backHome: "Back to the CV"
    },
    ai: {
        subtitle: "Paste a job ad or a link to one — the AI will compare it with Alik's experience.",
        jobPlaceholder: "Job description, or a link to it...",
        analyze: "Analyze the job ad",
        analyzing: "Analyzing...",
        newAnalysis: "New analysis",
        newAnalysisHint: "Analyze another job ad",
        rawTitle: "AI answer",
        rawNote: "The model gave no structured score — showing its text unchanged.",
        summaryTitle: "AI verdict",
        matchLabel: "Match",
        strengths: "Strengths",
        gaps: "Gaps and questions",
        followUpTitle: "Ask a follow-up about Alik's experience:",
        chatPlaceholder: "Your question about Alik's experience...",
        chatSend: "Send question",
        thinking: "The AI is thinking...",
        modelTitle: "AI model",
        modelAuto: "Auto — best available",
        bannerSub: "Check how a job ad matches this candidate",
        open: "Open AI Job Matcher",
        statusNoKey: "no key",
        statusCooldown: "limit ~{minutes} min",
        statusAnswered: "answered",
        statusReady: "ready",
        tooltipAnswered: "{model} ({provider}) answered. Click to choose another.",
        tooltipWillTry: "{model} ({provider}) will be tried first. Click to choose another.",
        pinHint: "The chosen model is tried first. If it runs out of quota, the request moves down the list automatically.",
        emptyAnswer: "The model returned an empty answer. Try again, or pick another model from the badge above.",
        errorNetwork: "Could not reach the AI service. Check your connection and try again.",
        errorTimeout: "The AI service did not answer in time. Try again.",
        errorRateLimitMinute: "Too many requests in a row. Try again in a minute.",
        errorRateLimitDay: "The daily request limit has been reached. Try again tomorrow.",
        errorUnavailable: "No AI model is available right now. Try again in a few minutes, or pick another model from the badge above.",
        errorJobUnreadable: "Could not read that page. Paste the text of the job ad instead.",
        errorGeneric: "The AI service returned an unexpected answer ({status}). Try again."
    }
};

import type { Translations } from "../schema.ts";

// הערה: זהו תרגום טקסט בלבד. האתר אינו תומך עדיין בפריסת RTL
// (כיוון הממשק, יישור, מיקום סמלים) — הטקסט העברי יוצג נכון,
// אך הרכיבים סביבו יישארו מיושרים ל-LTR.
export const he: Translations = {
    lastUpdate: "עדכון אחרון: 18 בנובמבר 2026",
    title: ["מהנדס AQA", "חוקר AI", "יוצר משחקים"],
    title_mobile: "מהנדס AQA\nחוקר AI\nיוצר משחקים",
    nav: {
        about: "עליי",
        experience: "ניסיון",
        education: "השכלה",
        skills: "כישורים",
        projects: "פרויקטים",
        additional: "נוסף",
        contact: "יצירת קשר",
        bottom_nav_label: "ניווט תחתון"
    },
    hero: {
        greeting: "היי! אני אליק",
        description: "מהנדס Automation QA ומשלב AI. אני בונה מסגרות בדיקה ניתנות להרחבה, יוצר אפליקציות web ומשחקים, ומשלב מערכות AI (LLM, STT, TTS, סוכנים אוטונומיים).",
        contactMe: "צור קשר",
        downloadCV: "הורד קורות חיים",
        emailCopied: "האימייל הועתק",
        openMailClient: "פתח לקוח דוא\"ל"
    },
    about: {
        title: "עליי",
        location: "אודסה, אוקראינה",
        content: "מהנדס QA Automation עם למעלה מ-5 שנות ניסיון כולל ב-QA (מתוכן למעלה מ-3 שנים ב-AQA). אני מבצע אוטומציה ל-Web, Desktop (C#/WinAppDriver) ו-Mobile (Java/Appium/Playwright). כמפתח, בניתי מערכת אקולוגית של 9 מוצרים, כולל MindStep (עם 23 בדיקות E2E ב-Playwright) ו-mod AI נרחב ל-Valheim. אני משתמש באופן פעיל בכלי AI מבוססי סוכנים (Claude Code, Gemini CLI, Antigravity IDE) כדי להאיץ פיתוח ויצירת בדיקות אוטומטיות.",
        hobbiesTitle: "תחביבים",
        philosophyTitle: "עקרונות הנדסה מרכזיים",
        philosophyItems: {
            greenfield: "הובלת QA עצמאית מאפס: ניסיון מעשי בהקמת תהליכי QA מקצה לקצה ואוטומציית בדיקות מאפס, ללא תשתית קודמת.",
            dynamicTests: "בדיקות אוטומטיות דינמיות מורכבות: כתיבת בדיקות אוטומטיות מתקדמות עם בחירת נתונים דינמית.",
            aiWorkflows: "פרודוקטיביות מונעת AI: שילוב כלי AI (Claude Code, Gemini CLI, Antigravity IDE) כדי להאיץ יצירת בדיקות."
        }
    },
    experience: {
        title: "ניסיון",
        showNonIT: "הצג ניסיון שאינו IT",
        hideNonIT: "הסתר ניסיון שאינו IT",
        present: "הווה",
        companies: {
            theater_company: "בית ספר לתיאטרון"
        },
        roles: {
            intellias_role: "Manual & Automation QA Engineer",
            absoft_role: "Manual QA Engineer",
            singree_role: "SEO Analyst",
            unicorn_role: "Video Editor",
            nutduet_role: "Video Editor & SDE",
            channel7_role: "Video Editor",
            krug_role: "Video Editor",
            theater_role: "תמיכה טכנית"
        },
        descriptions: {
            intellias_desc: "בדיקת אפליקציות Web, Desktop ו-Mobile. אוטומציית בדיקות (C#, Selenium, WinAppDriver, Appium). חקירת דליפות זיכרון ו-race conditions.",
            absoft_desc: "בדיקת מכשירים ואפליקציות מובייל עבור מקליט וידאו",
            singree_desc: "אופטימיזציה וניתוח מנועי חיפוש.",
            unicorn_desc: "עריכת וידאו לערוצי YouTube.",
            nutduet_desc: "עריכת אירועים והופעות במה.",
            channel7_desc: "עריכת מהדורות חדשות.",
            krug_desc: "עריכת מהדורות חדשות.",
            theater_desc: "תמיכה טכנית ביותר מ-100 הצגות תיאטרון. סאונד, תאורה, תכנות קונסולות, צילום ועריכת וידאו."
        }
    },
    education: {
        title: "השכלה",
        institutions: {
            polytech_name: "האוניברסיטה הפוליטכנית הלאומית של אודסה",
            theater_school_name: "בית ספר לתיאטרון לילדים"
        },
        descriptions: {
            polytech_desc: "תואר שני במערכות ורשתות מחשבים, המכון למערכות מחשבים",
            theater_school_desc: "מחלקת תיאטרון (2006-2012) // מחלקת מוזיקה (2009-2013)"
        }
    },
    skills: {
        title: "כישורים וטכנולוגיות",
        showMore: "הצג כישורים מיוחדים",
        hideMore: "הסתר כישורים מיוחדים",
        platforms: {
            desktop: "אפליקציית Desktop: C#, Selenium, WinAppDriver",
            web: "Web: C#, Selenium, Playwright",
            mobile: "אפליקציית Mobile: Java, IntelliJ IDEA, Selenium, Appium Inspector, Appium Server"
        },
        categories: {
            ai: "AI וזרימות עבודה מבוססות סוכנים",
            it: "IT ואוטומציה",
            design3d: "3D ועיצוב",
            video: "וידאו ומדיה",
            tools: "תוכנה וכלים"
        },
        items: {
            claudeCode: "Claude Code & CLI",
            geminiCli: "Gemini CLI & Studio",
            antigravityIde: "Antigravity IDE & CLI",
            cursor: "Cursor IDE",
            copilot: "GitHub Copilot",
            midjourney: "Midjourney",
            ai: "שילוב AI / LLM",
            csharp: "C#",
            java: "Java",
            playwright: "Playwright",
            blender: "Blender",
            slicer: "Cura / Creality Slicer",
            printing: "הדפסת 3D",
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
        highlights: "הישגים",
        iqLabel: "מנת משכל",
        olympicsLabel: "אולימפיאדה",
        driverLabel: "רישיון",
        title: "מידע נוסף",
        iq: "125 (מעל הממוצע)",
        olympics: "מקום 3 - 2016, אולימפיאדת אוקראינה לאבחון מערכות מחשבים",
        driver: "רישיון נהיגה (משנת 2015)",
        languages: {
            title: "שפות",
            uk: "אוקראינית — שפת אם",
            en: "אנגלית — A2 (טכנית / בסיוע AI)",
            ru: "רוסית — שוטפת"
        },
        hobbies: ["AI", "משחקי וידאו", "עיצוב", "כתיבת סקריפטים", "משחקי קופסה", "משחק מאפיה", "הדפסת 3D"]
    },
    projects: {
        title: "פרויקטים ותיק עבודות",
        featuredBadge: "תצוגת AI נבחרת",
        categories: {
            all: "כל הפרויקטים",
            games: "משחקים",
            apps: "אפליקציות",
            websites: "אתרים"
        },
        items: {
            and_dvergr: {
                title: "AndDvergrShallSpeakAI (Valheim AI Mod)",
                description: "מודיפיקציית AI מתקדמת עבור Valheim. משלבת LLM (Gemini, Groq, OpenAI, Ollama), STT (Whisper), Edge TTS וסוכני NPC אוטונומיים (חקלאים, אספנים, מתקנים, עורבי שליחויות).",
                button: "צפה בסרטון",
                tech: "C#, BepInEx, Gemini, Groq, OpenAI, Ollama, Edge TTS, Whisper STT"
            },
            mindstep: {
                title: "MindStep",
                description: "משחק web אסטרטגי לאימון המוח. מכוסה במלואו ב-23 בדיקות E2E אוטומטיות ב-Playwright להבטחת יציבות, איכות רגרסיה וביצועים.",
                button: "שחק",
                tech: "Svelte 5, TypeScript, Playwright, Tailwind"
            },
            slovko: {
                title: "Slovko",
                description: "אפליקציית לימוד מילים רב-פלטפורמית וחידת סגנון Wordle עם סטטיסטיקה אישית, חשבונות משתמשים, טבלת מובילים תחרותית ותמיכת i18n ב-7 שפות.",
                button: "התחל ללמוד",
                tech: "Svelte 5, TypeScript, Firebase, i18n"
            },
            digitalworkshop: {
                title: "DigitalWorkshop",
                description: "פורטל תצוגה אינטראקטיבי בנושא ימי המאחד את כל אפליקציות ה-web, המשחקים והכלים בממשק רספונסיבי אחד.",
                button: "פתח פורטל",
                tech: "SvelteKit 2, Svelte 5 (Runes), Vanilla CSS"
            },
            cv3d: {
                title: "3D CV Experience",
                description: "משחק קורות חיים תלת-ממדי אינטראקטיבי שנבנה מאפס ב-Godot 4. חקור את העולם, קיים אינטראקציה עם אובייקטים וגלה ביצי פסחא",
                button: "הפעל 3D CV",
                tech: "Godot Engine, GDScript, גרפיקת 3D"
            },
            cv_web: {
                title: "Alik CV Web",
                description: "אתר תיק עבודות אינטראקטיבי שנבנה עם Svelte 5, עם התראות toast, שמירת מצב ותמיכת i18n מלאה.",
                button: "צפה בתיק העבודות",
                tech: "Svelte 5, TypeScript, Toast System, i18n"
            },
            teatralo4ka: {
                title: "Teatralo4ka.odesa.ua",
                description: "האתר הרשמי ופורטל הניהול של בית הספר לתיאטרון של אודסה, עם ווידג'טים אינטראקטיביים, נושא אוקיינוס כהה וגלריות תמונות.",
                button: "בקר באתר",
                tech: "SvelteKit 2, Svelte 5, Firebase, CSS"
            },
            as5: {
                title: "בית ספר לאמנות №5",
                description: "האתר הרשמי של בית הספר לאמנות №5 של אודסה, עם תמיכה רב-לשונית, פיד חדשות ועיצוב רספונסיבי.",
                button: "בקר באתר",
                tech: "SvelteKit 2, Svelte 5, i18n, Static Adapter"
            },
            adoptananimal: {
                title: "Adopt an Animal",
                description: "אתר אימוץ בעלי חיים של מקלט באודסה: כרטיסי חתולים וכלבים עם מסננים, מועדפים וטופס בקשה.",
                button: "בקר באתר",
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
                button: "בקר באתר",
                tech: "Svelte 5 (Runes), Web Audio API, Canvas"
            },
            vetcrew: {
                title: "VetCrewGames",
                description: "פרויקט משחקים אינטראקטיבי התומך ביוזמות הצלת בעלי חיים ובמודעות להגנה על בעלי חיים.",
                button: "פתח פרויקט",
                tech: "Svelte 5, Web Games, CSS"
            }
        }
    },
    pdf_modal: {
        title: "בחר גרסת PDF",
        ats: "ATS / RMS",
        dark: "ערכת נושא כהה",
        light: "ערכת נושא בהירה",
        previewAlt: "תצוגה מקדימה של קורות החיים, {variant}"
    },
    ui: {
        skipToContent: "דלג לתוכן הראשי",
        background: "אפקט רקע",
        backgroundOff: "כבוי",
        backgroundParticles: "חלקיקים",
        backgroundWaves: "גלים",
        backgroundShapes: "צורות",
        particleCount: "מספר החלקיקים",
        waveLayers: "שכבות גלים",
        lineWidth: "עובי הקו",
        theme: "ערכת נושא",
        themeLight: "ערכה בהירה",
        themeDark: "ערכה כהה",
        language: "בחירת שפה",
        languageSearch: "חיפוש שפה…",
        profilePhoto: "תמונת פרופיל",
        filterProjects: "סינון פרויקטים",
        email: "אימייל",
        languageEmpty: "לא נמצאו שפות",
        pdfVersion: "גרסת PDF",
        machineTranslated: "טיוטת תרגום מכונה — ממתינה לבדיקה של דובר שפת אם",
        copyReport: "העתקת דוח השגיאות — גרסה {version}"
    },
    common: {
        close: "סגור",
        sound: "צליל"
    },
    scrollbar: {
        title: "פס גלילה",
        standard: "רגיל",
        custom: "של המחבר",
        minimap: "מינימפה מינימלית",
        minimapFull: "מינימפה",
        hold: "גלילה בריחוף"
    },
    errorPage: {
        notFoundTitle: "הדף לא נמצא",
        notFoundText: "הכתובת הזו לא קיימת. ייתכן שקוד השפה בקישור שגוי.",
        genericTitle: "משהו השתבש",
        genericText: "לא ניתן היה להציג את הדף. בדרך כלל רענון עוזר.",
        backHome: "חזרה לקורות החיים"
    },
    ai: {
        subtitle: "הדביקו טקסט של מודעת דרושים או קישור אליה — ה-AI ישווה אותה לניסיון של אליק.",
        jobPlaceholder: "תיאור המשרה או קישור למודעה...",
        analyze: "נתח את המודעה",
        analyzing: "מנתח...",
        newAnalysis: "ניתוח חדש",
        newAnalysisHint: "נתח מודעה אחרת",
        rawTitle: "תשובת ה-AI",
        rawNote: "המודל לא החזיר הערכה מובנית — מוצג הטקסט ללא שינוי.",
        summaryTitle: "מסקנת ה-AI",
        matchLabel: "התאמה",
        strengths: "נקודות חוזק",
        gaps: "פערים ושאלות",
        followUpTitle: "שאלו שאלה נוספת על הניסיון של אליק:",
        chatPlaceholder: "השאלה שלכם על הניסיון של אליק...",
        chatSend: "שליחת השאלה",
        thinking: "ה-AI חושב...",
        modelTitle: "מודל AI",
        modelAuto: "אוטומטי — הטוב ביותר הזמין",
        bannerSub: "בדקו כמה המשרה מתאימה למועמד",
        open: "פתח את AI Job Matcher",
        statusNoKey: "אין מפתח",
        statusCooldown: "מגבלה ~{minutes} דק'",
        statusAnswered: "השיב",
        statusReady: "מוכן",
        tooltipAnswered: "{model} ({provider}) השיב. לחצו כדי לבחור אחר.",
        tooltipWillTry: "תחילה ינוסה {model} ({provider}). לחצו כדי לבחור אחר.",
        pinHint: "המודל שנבחר מנוסה ראשון. אם המכסה שלו נגמרת, הבקשה עוברת אוטומטית לבא בתור.",
        emptyAnswer: "המודל החזיר תשובה ריקה. נסו שוב או בחרו מודל אחר בתגית שלמעלה.",
        errorNetwork: "לא הצלחנו להתחבר לשירות ה-AI. בדקו את החיבור ונסו שוב.",
        errorTimeout: "שירות ה-AI לא הגיב בזמן. נסו שוב.",
        errorRateLimitMinute: "יותר מדי בקשות ברצף. נסו שוב בעוד דקה.",
        errorRateLimitDay: "מכסת הבקשות היומית נוצלה. נסו שוב מחר.",
        errorUnavailable: "כרגע אין מודל זמין. נסו שוב בעוד כמה דקות או בחרו מודל אחר בתגית שלמעלה.",
        errorJobUnreadable: "לא ניתן לקרוא את הדף. הדביקו את טקסט המשרה.",
        errorGeneric: "שירות ה-AI החזיר תשובה בלתי צפויה ({status}). נסו שוב."
    }
};

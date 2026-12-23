import type { Translations } from "../schema.ts";

export const ko: Translations = {
    lastUpdate: "마지막 업데이트: 2026년 11월 18일",
    title: ["AQA 엔지니어", "AI 탐험가", "게임 제작자"],
    title_mobile: "AQA 엔지니어\nAI 탐험가\n게임 제작자",
    nav: {
        about: "소개",
        experience: "경력",
        education: "학력",
        skills: "기술",
        projects: "프로젝트",
        additional: "추가 정보",
        contact: "연락처",
        bottom_nav_label: "하단 내비게이션"
    },
    hero: {
        greeting: "안녕하세요! 알릭입니다",
        description: "Automation QA 엔지니어이자 AI 통합 전문가입니다. 확장 가능한 테스트 프레임워크를 구축하고, 웹 애플리케이션과 게임을 만들며, AI 시스템(LLM, STT, TTS, 자율 에이전트)을 통합합니다.",
        contactMe: "연락하기",
        downloadCV: "이력서 다운로드",
        emailCopied: "이메일이 복사되었습니다",
        openMailClient: "메일 클라이언트 열기"
    },
    about: {
        title: "소개",
        location: "우크라이나, 오데사",
        content: "5년 이상의 QA 경력(그 중 3년 이상은 AQA)을 보유한 QA 자동화 엔지니어입니다. Web, Desktop(C#/WinAppDriver), Mobile(Java/Appium/Playwright)을 자동화합니다. 개발자로서 MindStep(23개의 Playwright E2E 테스트 포함)과 Valheim용 대규모 AI 모드를 포함한 9개 제품으로 구성된 생태계를 구축했습니다. 개발과 자동 테스트 작성을 가속화하기 위해 에이전트 기반 AI 도구(Claude Code, Gemini CLI, Antigravity IDE)를 적극적으로 활용하고 있습니다.",
        hobbiesTitle: "취미",
        philosophyTitle: "핵심 엔지니어링 원칙",
        philosophyItems: {
            greenfield: "단독 QA 리더십(무에서 시작): 기존 인프라 없이 처음부터 엔드투엔드 QA 프로세스와 테스트 자동화를 구축한 실무 경험.",
            dynamicTests: "복잡한 동적 자동 테스트: 동적 데이터 선택을 활용한 고급 자동화 테스트 작성.",
            aiWorkflows: "AI 기반 생산성: 테스트 작성 속도를 높이기 위한 AI 도구(Claude Code, Gemini CLI, Antigravity IDE) 통합."
        }
    },
    experience: {
        title: "경력",
        showNonIT: "비IT 경력 보기",
        hideNonIT: "비IT 경력 숨기기",
        present: "현재",
        companies: {
            theater_company: "연극 학교"
        },
        roles: {
            intellias_role: "Manual & Automation QA Engineer",
            absoft_role: "Manual QA Engineer",
            singree_role: "SEO Analyst",
            unicorn_role: "Video Editor",
            nutduet_role: "Video Editor & SDE",
            channel7_role: "Video Editor",
            krug_role: "Video Editor",
            theater_role: "기술 지원"
        },
        descriptions: {
            intellias_desc: "Web, Desktop, Mobile 애플리케이션 테스트. 테스트 자동화(C#, Selenium, WinAppDriver, Appium). 메모리 누수 및 race condition 조사.",
            absoft_desc: "비디오 레코더의 장치 및 모바일 애플리케이션 테스트",
            singree_desc: "검색 엔진 최적화 및 분석.",
            unicorn_desc: "YouTube 채널용 영상 편집.",
            nutduet_desc: "행사 및 무대 공연 편집.",
            channel7_desc: "뉴스 방송 편집.",
            krug_desc: "뉴스 방송 편집.",
            theater_desc: "100회 이상의 연극 공연 기술 지원. 음향, 조명, 콘솔 프로그래밍, 영상 촬영 및 편집."
        }
    },
    education: {
        title: "학력",
        institutions: {
            polytech_name: "오데사 국립 공과대학교",
            theater_school_name: "어린이 연극 학교"
        },
        descriptions: {
            polytech_desc: "컴퓨터 시스템 및 네트워크 석사, 컴퓨터 시스템 연구소",
            theater_school_desc: "연극학과 (2006-2012) // 음악학과 (2009-2013)"
        }
    },
    skills: {
        title: "기술 및 스택",
        showMore: "전문 기술 더 보기",
        hideMore: "전문 기술 숨기기",
        platforms: {
            desktop: "데스크톱 앱: C#, Selenium, WinAppDriver",
            web: "웹: C#, Selenium, Playwright",
            mobile: "모바일 앱: Java, IntelliJ IDEA, Selenium, Appium Inspector, Appium Server"
        },
        categories: {
            ai: "AI 및 에이전트 워크플로우",
            it: "IT 및 자동화",
            design3d: "3D 및 디자인",
            video: "영상 및 미디어",
            tools: "소프트웨어 및 도구"
        },
        items: {
            claudeCode: "Claude Code & CLI",
            geminiCli: "Gemini CLI & Studio",
            antigravityIde: "Antigravity IDE & CLI",
            cursor: "Cursor IDE",
            copilot: "GitHub Copilot",
            midjourney: "Midjourney",
            ai: "AI / LLM 통합",
            csharp: "C#",
            java: "Java",
            playwright: "Playwright",
            blender: "Blender",
            slicer: "Cura / Creality Slicer",
            printing: "3D 프린팅",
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
        highlights: "주요 성과",
        iqLabel: "IQ",
        olympicsLabel: "올림피아드",
        driverLabel: "운전면허",
        title: "추가 정보",
        iq: "125 (평균 이상)",
        olympics: "3위 - 2016년, 전 우크라이나 컴퓨터 시스템 진단 올림피아드",
        driver: "운전면허증 (2015년 취득)",
        languages: {
            title: "언어",
            uk: "우크라이나어 — 모국어",
            en: "영어 — A2 (기술적 / AI 지원)",
            ru: "러시아어 — 유창함"
        },
        hobbies: ["AI", "비디오 게임", "디자인", "스크립팅", "보드게임", "마피아 게임", "3D 프린팅"]
    },
    projects: {
        title: "프로젝트 및 포트폴리오",
        featuredBadge: "주목할 만한 AI 쇼케이스",
        categories: {
            all: "전체 프로젝트",
            games: "게임",
            apps: "앱",
            websites: "웹사이트"
        },
        items: {
            and_dvergr: {
                title: "AndDvergrShallSpeakAI (Valheim AI Mod)",
                description: "Valheim을 위한 고급 AI 모드입니다. LLM(Gemini, Groq, OpenAI, Ollama), STT(Whisper), Edge TTS, 자율 NPC 에이전트(농부, 채집가, 수리공, 배달 까마귀)를 통합합니다.",
                button: "영상 보기",
                tech: "C#, BepInEx, Gemini, Groq, OpenAI, Ollama, Edge TTS, Whisper STT"
            },
            mindstep: {
                title: "MindStep",
                description: "전략적인 두뇌 훈련 웹 게임입니다. 안정성, 회귀 품질, 성능을 보장하기 위해 23개의 Playwright E2E 자동 테스트로 완전히 검증되었습니다.",
                button: "플레이",
                tech: "Svelte 5, TypeScript, Playwright, Tailwind"
            },
            slovko: {
                title: "Slovko",
                description: "개인 통계, 사용자 계정, 경쟁 리더보드 및 7개 언어 i18n 지원을 갖춘 크로스 플랫폼 단어 학습 앱 및 Wordle 스타일 퍼즐.",
                button: "학습 시작",
                tech: "Svelte 5, TypeScript, Firebase, i18n"
            },
            digitalworkshop: {
                title: "DigitalWorkshop",
                description: "모든 웹 앱, 게임, 도구를 하나의 반응형 인터페이스로 통합한 바다 테마의 인터랙티브 쇼케이스 허브 및 포트폴리오 포털입니다.",
                button: "포털 열기",
                tech: "SvelteKit 2, Svelte 5 (Runes), Vanilla CSS"
            },
            cv3d: {
                title: "3D CV Experience",
                description: "Godot 4로 처음부터 제작한 인터랙티브 3D 이력서 게임입니다. 세계를 탐험하고, 오브젝트와 상호작용하며, 이스터 에그를 발견해보세요",
                button: "3D CV 실행",
                tech: "Godot Engine, GDScript, 3D 그래픽"
            },
            cv_web: {
                title: "Alik CV Web",
                description: "토스트 알림, 상태 유지, 완전한 i18n 지원을 갖춘 Svelte 5 기반의 인터랙티브 웹 포트폴리오 사이트입니다.",
                button: "포트폴리오 보기",
                tech: "Svelte 5, TypeScript, Toast System, i18n"
            },
            teatralo4ka: {
                title: "Teatralo4ka.odesa.ua",
                description: "인터랙티브 위젯, 어두운 바다 테마, 사진 갤러리를 갖춘 오데사 연극 학교의 공식 웹사이트 및 관리 포털입니다.",
                button: "웹사이트 방문",
                tech: "SvelteKit 2, Svelte 5, Firebase, CSS"
            },
            as5: {
                title: "제5 예술학교",
                description: "다국어 지원, 뉴스 피드, 반응형 디자인을 갖춘 오데사 제5 예술학교의 공식 웹사이트입니다.",
                button: "웹사이트 방문",
                tech: "SvelteKit 2, Svelte 5, i18n, Static Adapter"
            },
            adoptananimal: {
                title: "Adopt an Animal",
                description: "오데사 보호소의 동물 입양 사이트. 필터로 고양이와 강아지를 찾고 즐겨찾기에 담아 입양 신청서를 보낼 수 있습니다.",
                button: "웹사이트 방문",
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
                button: "웹사이트 방문",
                tech: "Svelte 5 (Runes), Web Audio API, Canvas"
            },
            vetcrew: {
                title: "VetCrewGames",
                description: "동물 구조 활동과 동물 보호 인식을 지원하는 인터랙티브 게임 프로젝트입니다.",
                button: "프로젝트 열기",
                tech: "Svelte 5, Web Games, CSS"
            }
        }
    },
    pdf_modal: {
        title: "PDF 버전 선택",
        ats: "ATS / RMS",
        dark: "다크 테마",
        light: "라이트 테마",
        previewAlt: "이력서 미리보기, {variant}"
    },
    ui: {
        skipToContent: "본문으로 건너뛰기",
        background: "배경 효과",
        backgroundOff: "끄기",
        backgroundParticles: "입자",
        backgroundWaves: "물결",
        backgroundShapes: "도형",
        particleCount: "입자 수",
        waveLayers: "물결 레이어 수",
        lineWidth: "선 굵기",
        theme: "테마",
        themeLight: "밝은 테마",
        themeDark: "어두운 테마",
        language: "언어 선택",
        languageSearch: "언어 검색…",
        profilePhoto: "프로필 사진",
        filterProjects: "프로젝트 필터",
        email: "이메일",
        languageEmpty: "언어를 찾을 수 없습니다",
        pdfVersion: "PDF 버전",
        machineTranslated: "기계 번역 초안 — 원어민 검수 대기 중",
        copyReport: "오류 보고서 복사 — 버전 {version}"
    },
    common: {
        close: "닫기",
        sound: "소리"
    },
    scrollbar: {
        title: "스크롤바",
        standard: "기본",
        custom: "커스텀",
        minimap: "미니맵 (최소)",
        minimapFull: "미니맵",
        hold: "마우스 올리면 스크롤"
    },
    errorPage: {
        notFoundTitle: "페이지를 찾을 수 없습니다",
        notFoundText: "이 주소는 존재하지 않습니다. 링크의 언어 코드가 잘못되었을 수 있습니다.",
        genericTitle: "문제가 발생했습니다",
        genericText: "페이지를 표시할 수 없습니다. 새로 고침하면 대개 해결됩니다.",
        backHome: "이력서로 돌아가기"
    },
    ai: {
        subtitle: "채용 공고 내용이나 링크를 붙여 넣으세요. AI가 알릭의 경력과 비교합니다.",
        jobPlaceholder: "채용 공고 내용 또는 링크...",
        analyze: "공고 분석하기",
        analyzing: "분석 중...",
        newAnalysis: "새 분석",
        newAnalysisHint: "다른 공고 분석하기",
        rawTitle: "AI 답변",
        rawNote: "모델이 정해진 형식의 평가를 반환하지 않아 원문을 그대로 표시합니다.",
        summaryTitle: "AI 결론",
        matchLabel: "적합도",
        strengths: "강점",
        gaps: "부족한 점과 확인 사항",
        followUpTitle: "알릭의 경력에 대해 추가로 질문하기:",
        chatPlaceholder: "알릭의 경력에 대한 질문...",
        chatSend: "질문 보내기",
        thinking: "AI가 생각하는 중...",
        modelTitle: "AI 모델",
        modelAuto: "자동 — 사용 가능한 최적 모델",
        bannerSub: "공고가 후보자와 얼마나 맞는지 확인하기",
        open: "AI Job Matcher 열기",
        statusNoKey: "키 없음",
        statusCooldown: "제한 약 {minutes}분",
        statusAnswered: "응답함",
        statusReady: "사용 가능",
        tooltipAnswered: "{model}({provider})이(가) 응답했습니다. 클릭하여 다른 모델을 선택하세요.",
        tooltipWillTry: "먼저 {model}({provider})을(를) 시도합니다. 클릭하여 다른 모델을 선택하세요.",
        pinHint: "선택한 모델을 먼저 시도합니다. 한도를 모두 쓰면 요청은 자동으로 목록의 다음 모델로 넘어갑니다.",
        emptyAnswer: "모델이 빈 응답을 반환했습니다. 다시 시도하거나 위 배지에서 다른 모델을 선택하세요.",
        errorNetwork: "AI 서비스에 연결하지 못했습니다. 연결 상태를 확인한 뒤 다시 시도하세요.",
        errorTimeout: "AI 서비스가 제때 응답하지 않았습니다. 다시 시도하세요.",
        errorRateLimitMinute: "연속된 요청이 너무 많습니다. 1분 뒤에 다시 시도하세요.",
        errorRateLimitDay: "오늘의 요청 한도에 도달했습니다. 내일 다시 시도하세요.",
        errorUnavailable: "지금은 사용할 수 있는 모델이 없습니다. 몇 분 뒤에 다시 시도하거나 위 배지에서 다른 모델을 선택하세요.",
        errorJobUnreadable: "페이지를 읽을 수 없습니다. 채용 공고 내용을 붙여 넣으세요.",
        errorGeneric: "AI 서비스가 예상치 못한 응답을 반환했습니다({status}). 다시 시도하세요."
    }
};

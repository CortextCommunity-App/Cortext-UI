export interface TranslationDictionary {
  nav: {
    questions: string;
    faq: string;
    leaderboard: string;
    events: string;
    login: string;
    get_started: string;
    start: string;
  };
  hero: {
    badge: string;
    title_start: string;
    title_highlight: string;
    title_end: string;
    subtitle: string;
    cta_start: string;
    cta_browse: string;
  };
  questions_preview: {
    eyebrow: string;
    title: string;
    description: string;
    feed_badge: string;
    browse_cta: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    description: string;
    q1: string;
    a1: string;
    q2: string;
    a2: string;
    q3: string;
    a3: string;
  };
  common: {
    language: string;
    profile: string;
    settings: string;
    logout: string;
  };
}

export const en: TranslationDictionary = {
  nav: {
    questions: "Questions",
    faq: "FAQ",
    leaderboard: "Leaderboard",
    events: "Events",
    login: "Login",
    get_started: "Get Started",
    start: "Start",
  },
  hero: {
    badge: "Cortex Community",
    title_start: "Building your next",
    title_highlight: "learning move",
    title_end: ".",
    subtitle:
      "A student-first community where learners ask questions, get trusted answers, follow topics, and grow through lessons and coding challenges.",
    cta_start: "Get Started",
    cta_browse: "Browse Questions",
  },
  questions_preview: {
    eyebrow: "Explore Community Questions",
    title: "Browse the discussions that push learning forward.",
    description:
      "Questions are organized to surface what is current, what is useful, and what deserves deeper study.",
    feed_badge: "Live question feed with topic-based discovery",
    browse_cta: "Browse Questions",
  },
  faq: {
    eyebrow: "FAQ",
    title: "A few practical questions before you join.",
    description:
      "The platform is designed to connect students with trusted answers and real academic momentum.",
    q1: "Who is Cortex Community for?",
    a1: "It is designed for students who want a structured place to ask questions, learn from peers and instructors, and keep progress visible over time.",
    q2: "Can instructors participate without taking over the space?",
    a2: "Yes. Instructors can guide threads, post announcements, and support students while the platform remains student-first.",
    q3: "What can I do beyond asking questions?",
    a3: "You can follow topics, watch video lessons, complete coding challenges, and build reputation through helpful contributions.",
  },
  common: {
    language: "Language",
    profile: "Profile",
    settings: "Settings",
    logout: "Logout",
  },
};

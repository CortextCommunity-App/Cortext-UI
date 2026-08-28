export interface Dictionary {
  nav: {
    questions: string;
    faq: string;
    leaderboard: string;
    events: string;
    messages: string;
    login: string;
    get_started: string;
    start: string;
    dashboard: string;
    user_management: string;
    analytics: string;
    feedback: string;
    general: string;
    learning: string;
    admin_tools: string;
    profile: string;
    settings: string;
    logout: string;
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
  feed: {
    latest: string;
    unanswered: string;
    answered: string;
    popular: string;
    needs_attention: string;
    ask_question: string;
    search_placeholder: string;
    all_topics: string;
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
  auth: {
    login: string;
    register: string;
    forgot_password: string;
    email: string;
    password: string;
    logout_confirm_title: string;
    logout_confirm_desc: string;
    cancel: string;
    log_out: string;
  };
  common: {
    language: string;
    profile: string;
    settings: string;
    logout: string;
    search: string;
    cancel: string;
    save: string;
  };
}

export const en: Dictionary = {
  nav: {
    questions: "Questions",
    faq: "FAQ",
    leaderboard: "Leaderboard",
    events: "Events & Hackathons",
    messages: "Messages",
    login: "Login",
    get_started: "Get Started",
    start: "Start",
    dashboard: "Dashboard",
    user_management: "User Management",
    analytics: "Analytics",
    feedback: "Feedback & Polls",
    general: "General",
    learning: "Learning",
    admin_tools: "Admin Tools",
    profile: "Profile",
    settings: "Settings",
    logout: "Logout",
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
  feed: {
    latest: "Latest",
    unanswered: "Unanswered",
    answered: "Answered",
    popular: "Popular",
    needs_attention: "Needs Attention",
    ask_question: "Ask Question",
    search_placeholder: "Search questions, topics, or keywords...",
    all_topics: "All Topics",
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
  auth: {
    login: "Log in",
    register: "Create Account",
    forgot_password: "Forgot Password",
    email: "Email Address",
    password: "Password",
    logout_confirm_title: "Log out of Cortex Community?",
    logout_confirm_desc: "You'll need to sign in again to continue asking questions and joining discussions.",
    cancel: "Cancel",
    log_out: "Log out",
  },
  common: {
    language: "Language",
    profile: "Profile",
    settings: "Settings",
    logout: "Logout",
    search: "Search",
    cancel: "Cancel",
    save: "Save",
  },
};

export type ProfileTabId =
  | "overview"
  | "questions"
  | "saved"
  | "events";

export type ProfileUser = {
  name: string;
  username: string;
  email: string;
  role: string;
  title: string;
  bio: string;
  topics: string[];
  profileImagePath?: string;
  major: string;
  year: string;
  university: string;
  department?: string;
  location: string;
  focus: string;
  joined: string;
  learningGoal: string;
  socialLinks: {
    linkedin: string;
    github: string;
    telegram: string;
    facebook: string;
    portfolio: string;
  };
};

export type ProfileStat = {
  label: string;
  value: string;
};

export type ProfileQuestion = {
  id?: string;
  title: string;
  description?: string;
  tags: string[];
  answers: number;
  upvotes?: number;
  views?: number;
  status?: "Open" | "Answered" | "Instructor Verified" | string;
  savedDate?: string;
};

export type ProfileEvent = {
  id?: string;
  title: string;
  date: string;
  type?: string;
  status?: string;
  location?: string;
  organizer: string;
  ticketCode?: string;
  checkedIn?: boolean;
  coverImageUrl?: string;
};

export type ProfileActivity = {
  title: string;
  description: string;
  time: string;
};

export type ProfileAchievementType =
  | "Coding Challenge"
  | "Hackathon"
  | "Workshop"
  | "Badge";

export type ProfileAchievementStatus = "Completed" | "Earned";

export type ProfileAchievement = {
  id: string;
  userId: string;
  title: string;
  type: ProfileAchievementType;
  issuedBy: string;
  issuedDate: string;
  status: ProfileAchievementStatus;
  recipientName: string;
  recipientRole: string;
  certificateId: string;
  description: string;
  certificateAvailable: boolean;
};

export type ProfileData = {
  userId: string;
  user: ProfileUser;
  stats: ProfileStat[];
  activities: ProfileActivity[];
  achievements: ProfileAchievement[];
  topTopics: string[];
  learningProgress: {
    label: string;
    value: string;
  }[];
  questions: ProfileQuestion[];
  savedQuestions: ProfileQuestion[];
  registeredEvents: ProfileEvent[];
};

// Central API types matching OpenAPI 3.1 Spring Boot contracts

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  errors: ApiFieldError[] | null;
  timestamp: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first?: boolean;
  last?: boolean;
  empty?: boolean;
}

// ================= AUTH =================
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'STUDENT' | 'INSTRUCTOR';
}

export interface RegisterResponse {
  userId: string;
  fullName: string;
  email: string;
  role: 'STUDENT' | 'INSTRUCTOR';
  status: string;
}

export interface VerifyOtpRequest {
  email: string;
  otpCode: string;
}

export interface ResendOtpRequest {
  email: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otpCode: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserSummary {
  id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  username: string;
  email: string;
  role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  avatar?: string;
  avatarUrl?: string;
  profileImageUrl?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
  user: UserSummary;
}

// ================= PROFILE =================
export interface FullProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  avatarUrl: string | null;
  bio: string | null;
  university: string | null;
  location: string | null;
  portfolioUrl: string | null;
  techStack: string[];
  reputation: number;
  questionsCount: number;
  answersCount: number;
  badgesCount: number;
}

export interface UpdateProfileRequest {
  fullName?: string;
  username?: string;
  bio?: string;
  university?: string;
  location?: string;
  portfolioUrl?: string;
  techStack?: string[];
}

export interface AvatarUploadResponse {
  avatarUrl: string;
}

// ================= QUESTIONS & ANSWERS =================
export interface QuestionItem {
  id: string;
  title: string;
  content: string;
  status: 'OPEN' | 'RESOLVED' | 'CLOSED';
  viewCount: number;
  answersCount: number;
  upvoteCount: number;
  hasVerifiedAnswer: boolean;
  isBookmarkedByCurrentUser: boolean;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
  };
  category: {
    id: string;
    categoryName: string;
  };
  tags: Array<{
    id: string;
    tagName: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionDetails extends QuestionItem {
  answers: AnswerItem[];
}

export interface CreateQuestionRequest {
  title: string;
  content: string;
  categoryId?: string;
  topic?: string;
  tagIds?: string[];
  tags?: string[];
}

export interface AnswerItem {
  id: string;
  questionId: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
  };
  content: string;
  verified: boolean;
  accepted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnswerRequest {
  content: string;
}

export interface VoteResponse {
  targetId: string;
  targetType: 'QUESTION' | 'ANSWER';
  currentUserVote: number | null;
  upvoteCount: number;
  downvoteCount: number;
  score: number;
}

// ================= LEADERBOARD =================
export interface LeaderboardItem {
  userId: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
  reputationScore: number;
}

// ================= EVENTS =================
export interface EventItem {
  id: string;
  title: string;
  description: string;
  eventType: 'Hackathon' | 'Workshop' | 'Tech Talk' | 'Seminar' | string;
  coverImageUrl: string | null;
  location: string;
  startDatetime: string;
  endDatetime: string;
  attendeeCount: number;
  registered?: boolean;
  liked?: boolean;
}

export interface EventRegistrationRequest {
  fullName: string;
  email: string;
  phone: string;
}

// ================= ADMIN =================
export interface SystemStatus {
  liveSessionsCount: number;
  uptimePercentage: number;
}

export interface AdminStats {
  totalUsers: number;
  activeStudents: number;
  verifiedMentors: number;
  systemStatus: SystemStatus;
  totalMembers?: number;
  totalStudents?: number;
  totalInstructors?: number;
  activeMembersCount?: number;
}

export interface AdminUserItem {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED' | 'DISABLED' | 'PENDING_VERIFICATION';
  active: boolean;
  joinedDate: string;
  reputation: number;
}

export interface AuditLogItem {
  id: string;
  action: string;
  actorUsername: string;
  targetType: string;
  targetId: string;
  details: string;
  timestamp: string;
}

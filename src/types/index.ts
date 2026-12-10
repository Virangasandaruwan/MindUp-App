/** Categories used for goals, game results and progress tracking. */
export type ActivityCategory =
  | 'Thinking'
  | 'Memory'
  | 'Creativity'
  | 'Relaxation'
  | 'Human Values';

export type GameId = 'memory' | 'logic' | 'creativity' | 'relaxation';

/** One finished game, stored at users/{uid}/gameResults/{id}. */
export interface GameResult {
  id: string;
  gameId: GameId;
  gameTitle: string;
  category: ActivityCategory;
  /** 0-100 score calculated by the game. */
  score: number;
  moves: number;
  durationSeconds: number;
  /** Local calendar day, YYYY-MM-DD. */
  day: string;
  createdAtMs: number;
}

export type GameResultInput = Pick<
  GameResult,
  'gameId' | 'gameTitle' | 'category' | 'score' | 'moves' | 'durationSeconds'
>;

/** A daily goal definition (the list of goals itself lives in code). */
export interface GoalTemplate {
  id: string;
  title: string;
  subtitle: string;
  category: ActivityCategory;
  icon: string;
}

export interface Goal extends GoalTemplate {
  completed: boolean;
}

/** One completed goal on one day: users/{uid}/goalCompletions/{day}_{goalId}. */
export interface GoalCompletion {
  id: string;
  goalId: string;
  category: ActivityCategory;
  day: string;
  createdAtMs: number;
}

export interface UserSettings {
  notifications: boolean;
  dailyReminder: boolean;
  darkMode: boolean;
}

export interface UserProfile {
  displayName: string;
  email: string;
  interests: string[];
  settings: UserSettings;
}

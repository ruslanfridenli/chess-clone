export interface GameRecord {
  id: string;
  date: string;
  botName: string;
  botElo: number;
  playerColor: 'w' | 'b';
  result: 'win' | 'loss' | 'draw';
  reason: string;
  pgn: string;
  moves: string[]; // UCI-ish SAN list from history verbose -> san
  fen: string; // final fen
  rated: boolean;
}

export interface Profile {
  name: string;
  elo: number;
  puzzleElo: number;
  wins: number;
  losses: number;
  draws: number;
  ratingHistory: { t: number; elo: number }[];
  games: GameRecord[];
  puzzleStreak: number;
  puzzlesSolved: number;
  sound: boolean;
  boardTheme: string;
  pieceSet: 'cburnett' | 'outline';
  coachEnabled: boolean;
}

const KEY = 'chessclon.profile.v1';

export const DEFAULT_PROFILE: Profile = {
  name: 'Player',
  elo: 800,
  puzzleElo: 400,
  wins: 0,
  losses: 0,
  draws: 0,
  ratingHistory: [{ t: Date.now(), elo: 800 }],
  games: [],
  puzzleStreak: 0,
  puzzlesSolved: 0,
  sound: true,
  boardTheme: 'green',
  pieceSet: 'cburnett',
  coachEnabled: true,
};

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const p = JSON.parse(raw) as Profile;
    return { ...DEFAULT_PROFILE, ...p };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

export function resetProfile(): Profile {
  const p = { ...DEFAULT_PROFILE, ratingHistory: [{ t: Date.now(), elo: 800 }] };
  saveProfile(p);
  return p;
}

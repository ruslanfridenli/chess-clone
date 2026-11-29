import { createContext, useContext } from 'react';
import type { BotDef as Bot } from '../lib/bots';
import type { Profile } from '../lib/storage';

export type Page = 'onboarding' | 'home' | 'play' | 'puzzles' | 'puzzle' | 'lessons' | 'profile' | 'settings' | 'game' | 'review';

export interface GameConfig {
  bot: Bot;
  mode: 'challenge' | 'friendly';
  color: 'w' | 'b';
  timeControl: number; // seconds, 0 = unlimited
  coach: boolean;
}

export interface AppCtx {
  page: Page;
  setPage: (p: Page) => void;
  gameConfig: GameConfig | null;
  startGame: (cfg: GameConfig) => void;
  reviewPgn: string | null;
  setReviewPgn: (p: string | null) => void;
  profile: Profile;
  updateProfile: (p: Partial<Profile> | ((prev: Profile) => Profile)) => void;
  puzzleId: number | null;
  setPuzzleId: (id: number | null) => void;
}

export const Ctx = createContext<AppCtx>({
  page: 'home', setPage: () => {}, gameConfig: null, startGame: () => {},
  reviewPgn: null, setReviewPgn: () => {},
  profile: {} as Profile, updateProfile: () => {}, puzzleId: null, setPuzzleId: () => {},
});
export const useApp = () => useContext(Ctx);

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 45 45" className="w-9 h-9"><rect width="45" height="45" rx="6" fill="#81b64c"/><path d="M22.5 11c-2.5 0-4.5 2-4.5 4.5 0 1.5.8 2.8 2 3.5l-1 6h7l-1-6c1.2-.7 2-2 2-3.5 0-2.5-2-4.5-4.5-4.5z" fill="#fff"/><rect x="15" y="27" width="15" height="3" rx="1.5" fill="#fff"/><rect x="17" y="32" width="11" height="3" rx="1.5" fill="#fff"/></svg>
      <span className="text-xl font-black tracking-tight text-white">Chess<span className="text-[#81b64c]">.clone</span></span>
    </div>
  );
}

export function Avatar({ bot, size = 48 }: { bot: Bot | null; size?: number }) {
  if (!bot) {
    return (
      <div className="rounded-full flex items-center justify-center font-bold text-white" style={{ width: size, height: size, background: '#3d5a45', fontSize: size * 0.45 }}>
        <svg viewBox="0 0 45 45" width={size * 0.7} height={size * 0.7}><path d="M22.5 10c-3 0-5.5 2.5-5.5 5.5 0 1.8 1 3.3 2.4 4.1l-1.2 7h8.6l-1.2-7c1.4-.8 2.4-2.3 2.4-4.1C28 12.5 25.5 10 22.5 10z" fill="#fff"/><rect x="14" y="28" width="17" height="3.5" rx="1.7" fill="#fff"/><rect x="16.5" y="34" width="12" height="3.5" rx="1.7" fill="#fff"/></svg>
      </div>
    );
  }
  const initials = bot.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="rounded-full flex items-center justify-center font-black text-white overflow-hidden" style={{ width: size, height: size, background: bot.avatar, fontSize: size * 0.38 }}>
      {bot.avatar.startsWith('#') || bot.avatar.startsWith('rgb') || bot.avatar.startsWith('hsl') ? initials : initials}
    </div>
  );
}

export function PieceIcon({ type, color = 'w', size = 20 }: { type: string; color?: string; size?: number }) {
  const map: Record<string, string> = { k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: 'P' };
  const key = (color === 'w' ? 'w' : 'b') + (map[type] || 'P');
  return <img src={`/pieces/${key}.svg`} alt={type} style={{ width: size, height: size }} draggable={false} />;
}


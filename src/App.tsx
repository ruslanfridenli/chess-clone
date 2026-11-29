import { useState } from 'react';
import { loadProfile, saveProfile } from './lib/storage';
import type { Profile } from './lib/storage';
import { Ctx, type GameConfig, type Page } from './components/ui';
import Home from './screens/Home';
import Play from './screens/Play';
import GameScreen from './screens/GameScreen';
import Review from './screens/Review';
import Puzzles from './screens/Puzzles';
import PuzzleRun from './screens/PuzzleRun';
import Lessons from './screens/Lessons';
import ProfileScreen from './screens/Profile';
import Settings from './screens/Settings';
import Onboarding from './screens/Onboarding';

export default function App() {
  const [profile, setProfile] = useState<Profile>(() => loadProfile());
  const [onboarded] = useState(() => localStorage.getItem('chessclon.onboarded') === '1');
  const [page, setPage] = useState<Page>(onboarded ? 'home' : 'onboarding');
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [reviewPgn, setReviewPgn] = useState<string | null>(null);
  const [puzzleId, setPuzzleId] = useState<number | null>(null);

  const updateProfile = (p: Partial<Profile> | ((prev: Profile) => Profile)) => {
    setProfile(prev => {
      const patch = typeof p === 'function' ? p(prev) : p;
      const next = { ...prev, ...patch };
      saveProfile(next);
      return next;
    });
  };

  const startGame = (cfg: GameConfig) => {
    setGameConfig(cfg);
    setPage('game');
  };

  const ctx = {
    page, setPage, gameConfig, startGame,
    reviewPgn, setReviewPgn,
    profile, updateProfile, puzzleId, setPuzzleId,
  };

  return (
    <Ctx.Provider value={ctx}>
      <div className="min-h-screen w-full" style={{ background: '#302e2b' }}>
        {page === 'onboarding' && <Onboarding onDone={(name, elo) => {
          updateProfile({ name, elo, ratingHistory: [{ t: Date.now(), elo }] });
          localStorage.setItem('chessclon.onboarded', '1');
          setPage('home');
        }} />}
        {page === 'home' && <Home />}
        {page === 'play' && <Play />}
        {page === 'game' && gameConfig && <GameScreen key={`${gameConfig.bot.id}-${Date.now()}`} />}
        {page === 'review' && <Review pgn={reviewPgn} />}
        {page === 'puzzles' && <Puzzles />}
        {page === 'puzzle' && <PuzzleRun puzzleId={puzzleId} />}
        {page === 'lessons' && <Lessons />}
        {page === 'profile' && <ProfileScreen />}
        {page === 'settings' && <Settings />}
      </div>
    </Ctx.Provider>
  );
}

import { useState } from 'react';
import { useApp } from '../components/ui';

function Sparkline({ data, w = 260, h = 48 }: { data: { t: number; elo: number }[]; w?: number; h?: number }) {
  if (data.length < 2) return <div className="text-xs opacity-50">Недостаточно данных для графика</div>;
  const elos = data.map(d => d.elo);
  const min = Math.min(...elos) - 20, max = Math.max(...elos) + 20;
  const pts = data.map((d, i) => `${(i / (data.length - 1)) * w},${h - ((d.elo - min) / (max - min)) * h}`).join(' ');
  return (
    <svg width={w} height={h} className="w-full">
      <polyline points={pts} fill="none" stroke="#81b64c" strokeWidth="2" />
    </svg>
  );
}

export default function ProfileScreen() {
  const { setPage, setReviewPgn, profile } = useApp();
  const [tab, setTab] = useState<'stats' | 'games'>('stats');
  const total = profile.wins + profile.losses + profile.draws;
  const wr = total ? Math.round((profile.wins / total) * 100) : 0;

  const reviewGame = (pgn: string) => {
    setReviewPgn(pgn);
    setPage('review');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      <header className="flex items-center justify-between">
        <button onClick={() => setPage('home')} className="btn px-4 py-2">← Назад</button>
        <h1 className="text-xl font-black">Профиль</h1>
        <div className="w-16" />
      </header>

      <div className="panel p-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white" style={{ background: '#3d5a45' }}>
          {profile.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="text-2xl font-black">{profile.name}</div>
          <div className="text-sm opacity-60">Рейтинг: <b className="text-[#81b64c] text-lg">{profile.elo}</b></div>
          <div className="text-xs opacity-50">Puzzle Elo: {profile.puzzleElo} · Решено: {profile.puzzlesSolved}</div>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab('stats')} className={`btn px-4 py-2 text-sm ${tab === 'stats' ? 'btn-primary' : ''}`}>Статистика</button>
        <button onClick={() => setTab('games')} className={`btn px-4 py-2 text-sm ${tab === 'games' ? 'btn-primary' : ''}`}>Архив партий ({profile.games.length})</button>
      </div>

      {tab === 'stats' && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-3 text-center">
            {[
              ['Победы', profile.wins, '#81b64c'],
              ['Поражения', profile.losses, '#ef4444'],
              ['Ничьи', profile.draws, '#eab308'],
              ['Winrate', wr + '%', '#38bdf8'],
            ].map(([l, v, c]) => (
              <div key={l as string} className="panel p-4">
                <div className="text-2xl font-black" style={{ color: c as string }}>{v}</div>
                <div className="text-xs opacity-60">{l}</div>
              </div>
            ))}
          </div>
          <div className="panel p-4">
            <div className="font-bold mb-2">Динамика рейтинга</div>
            <Sparkline data={profile.ratingHistory} />
          </div>
        </div>
      )}

      {tab === 'games' && (
        <div className="space-y-2">
          {profile.games.length === 0 && <div className="panel p-8 text-center opacity-60">Партий пока нет. Сыграй с ботом!</div>}
          {profile.games.map(g => (
            <div key={g.id} className="panel p-4 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm">
                  {g.result === 'win' ? '✅' : g.result === 'loss' ? '❌' : '🤝'} vs {g.botName} ({g.botElo})
                  {g.rated ? '' : ' · не рейтинг.'}
                </div>
                <div className="text-xs opacity-60">{new Date(g.date).toLocaleString()} · {g.playerColor === 'w' ? 'белые' : 'чёрные'} · {g.reason}</div>
              </div>
              <button onClick={() => reviewGame(g.pgn)} className="btn px-4 py-1.5 text-sm">Разбор</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

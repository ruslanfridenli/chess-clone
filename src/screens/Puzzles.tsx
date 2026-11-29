import { useMemo, useState } from 'react';
import { PUZZLES } from '../data/puzzles';
import { useApp } from '../components/ui';

const CATS: Record<string, string> = {
  mate1: 'Мат в 1', mate2: 'Мат в 2', mate3: 'Мат в 3',
  fork: 'Вилки', pin: 'Связки', skewer: 'Развязки', discovered: 'Вскрытые атаки',
  hanging: 'Бери фигуру', promotion: 'Проходные', endgame: 'Эндшпиль',
};

export default function Puzzles() {
  const { setPage, setPuzzleId, profile } = useApp();
  const [cat, setCat] = useState<string>('all');
  const [diff, setDiff] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');

  const list = useMemo(() => PUZZLES.filter(p => {
    if (cat !== 'all' && p.category !== cat) return false;
    if (diff === 'easy' && p.rating > 800) return false;
    if (diff === 'medium' && (p.rating <= 800 || p.rating > 1400)) return false;
    if (diff === 'hard' && p.rating <= 1400) return false;
    return true;
  }).sort((a, b) => a.rating - b.rating), [cat, diff]);

  const startRandom = () => {
    const pool = list.length ? list : PUZZLES;
    const p = pool[Math.floor(Math.random() * pool.length)];
    setPuzzleId(p.id);
    setPage('puzzle');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <header className="flex items-center justify-between">
        <button onClick={() => setPage('home')} className="btn px-4 py-2">← Назад</button>
        <h1 className="text-xl font-black">Тактические задачи</h1>
        <div className="panel px-3 py-1.5 text-sm">Puzzle Elo: <b className="text-[#81b64c]">{profile.puzzleElo}</b></div>
      </header>

      <div className="panel p-4 flex flex-wrap items-center gap-3">
        <button onClick={startRandom} className="btn-primary px-6 py-2.5">▶ Случайная задача</button>
        <select value={cat} onChange={e => setCat(e.target.value)} className="rounded-lg px-3 py-2 text-sm font-semibold" style={{ background: '#3d3b38', color: '#fff', border: '1px solid #57534e' }}>
          <option value="all">Все категории</option>
          {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={diff} onChange={e => setDiff(e.target.value as never)} className="rounded-lg px-3 py-2 text-sm font-semibold" style={{ background: '#3d3b38', color: '#fff', border: '1px solid #57534e' }}>
          <option value="all">Любая сложность</option>
          <option value="easy">Лёгкие (&lt;800)</option>
          <option value="medium">Средние (800–1400)</option>
          <option value="hard">Сложные (&gt;1400)</option>
        </select>
        <span className="text-sm opacity-60 ml-auto">{list.length} задач</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map(p => (
          <button key={p.id} onClick={() => { setPuzzleId(p.id); setPage('puzzle'); }} className="panel p-4 text-left hover:scale-[1.02] transition-transform">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#81b64c22', color: '#81b64c' }}>{CATS[p.category] ?? p.category}</span>
              <span className="text-xs font-bold text-[#81b64c]">{p.rating}</span>
            </div>
            <div className="font-bold text-sm">{p.name}</div>
            <div className="text-xs opacity-50 mt-1">{p.moves.length} ходов</div>
          </button>
        ))}
      </div>
    </div>
  );
}

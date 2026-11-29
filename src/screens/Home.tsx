import { useApp, Logo } from '../components/ui';

export default function Home() {
  const { setPage, profile } = useApp();
  const tiles = [
    { title: 'Играть', sub: 'Выбери соперника', icon: '♞', color: '#81b64c', page: 'play' as const },
    { title: 'Тактика', sub: 'Решай задачи', icon: '♜', color: '#7fa8d9', page: 'puzzles' as const },
    { title: 'Уроки', sub: 'Обучение', icon: '♟', color: '#e8a33d', page: 'lessons' as const },
    { title: 'Профиль', sub: 'Статистика и рейтинг', icon: '♛', color: '#c58af9', page: 'profile' as const },
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      <header className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-3">
          <div className="panel px-4 py-2 flex items-center gap-2">
            <span className="text-xs opacity-60">Рейтинг</span>
            <span className="font-black text-[#81b64c]">{profile.elo}</span>
          </div>
          <button onClick={() => setPage('settings')} className="panel w-10 h-10 flex items-center justify-center text-lg">⚙</button>
        </div>
      </header>
      <section>
        <h2 className="text-lg font-bold mb-3 opacity-80">Привет, {profile.name}!</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {tiles.map(t => (
            <button key={t.title} onClick={() => setPage(t.page)} className="panel p-5 text-left hover:scale-[1.02] transition-transform">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3" style={{ background: t.color + '33' }}>
                <span style={{ color: t.color }}>{t.icon}</span>
              </div>
              <div className="font-bold">{t.title}</div>
              <div className="text-xs opacity-60">{t.sub}</div>
            </button>
          ))}
        </div>
      </section>
      <section className="panel p-5">
        <h3 className="font-bold mb-3">Твоя статистика</h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg p-3" style={{ background: '#3d3b38' }}>
            <div className="text-2xl font-black text-[#81b64c]">{profile.wins}</div>
            <div className="text-xs opacity-60">Победы</div>
          </div>
          <div className="rounded-lg p-3" style={{ background: '#3d3b38' }}>
            <div className="text-2xl font-black text-red-400">{profile.losses}</div>
            <div className="text-xs opacity-60">Поражения</div>
          </div>
          <div className="rounded-lg p-3" style={{ background: '#3d3b38' }}>
            <div className="text-2xl font-black text-yellow-400">{profile.draws}</div>
            <div className="text-xs opacity-60">Ничьи</div>
          </div>
        </div>
        <div className="mt-3 flex justify-between text-xs opacity-60">
          <span>Рейтинг задач: <b className="text-white">{profile.puzzleElo}</b></span>
          <span>Решено задач: <b className="text-white">{profile.puzzlesSolved}</b></span>
          <span>Серия: <b className="text-white">{profile.puzzleStreak}</b></span>
        </div>
      </section>
    </div>
  );
}

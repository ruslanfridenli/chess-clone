import { useState } from 'react';
import { BOTS, type BotDef } from '../lib/bots';
import { useApp, Avatar } from '../components/ui';

const TIERS = [
  { label: 'Новички 250–800', max: 800 },
  { label: 'Любители 1000–1600', max: 1600 },
  { label: 'Мастера 1800–2500', max: 2500 },
  { label: 'Гроссмейстеры 2700–3200', max: 3300 },
];

export default function Play() {
  const { setPage, startGame, profile } = useApp();
  const [bot, setBot] = useState<BotDef | null>(null);
  const [mode, setMode] = useState<'challenge' | 'friendly'>('challenge');
  const [color, setColor] = useState<'w' | 'b'>('w');
  const [tc, setTc] = useState(0);
  const [coach, setCoach] = useState(profile.coachEnabled);

  const begin = () => {
    if (!bot) return;
    startGame({ bot, mode, color, timeControl: tc, coach });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <header className="flex items-center justify-between">
        <button onClick={() => setPage('home')} className="btn px-4 py-2">← Назад</button>
        <h1 className="text-xl font-black">Выбор соперника</h1>
        <div className="panel px-3 py-1.5 text-sm">Твой рейтинг: <b className="text-[#81b64c]">{profile.elo}</b></div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
        <div className="space-y-5">
          {TIERS.map(tier => {
            const bots = BOTS.filter(b => b.elo <= tier.max && b.elo > (tier.max === 800 ? 0 : tier.max === 1600 ? 800 : tier.max === 2500 ? 1600 : 2500));
            if (!bots.length) return null;
            return (
              <div key={tier.label}>
                <h3 className="text-sm font-bold uppercase opacity-60 mb-2">{tier.label}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {bots.map(b => (
                    <button
                      key={b.id}
                      onClick={() => setBot(b)}
                      className={`panel p-3 text-center transition-all ${bot?.id === b.id ? 'ring-2 ring-[#81b64c] scale-[1.03]' : 'hover:scale-[1.02]'}`}
                    >
                      <Avatar bot={b} size={44} />
                      <div className="mt-2 font-bold text-sm truncate">{b.name}</div>
                      <div className="text-xs opacity-60">{b.title}</div>
                      <div className="text-xs font-bold text-[#81b64c] mt-0.5">{b.elo}</div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          <div className="panel p-4 space-y-4">
            <h3 className="font-bold">Настройки партии</h3>
            <div>
              <label className="text-xs font-bold uppercase opacity-60">Режим</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button onClick={() => setMode('challenge')} className={`btn py-2 text-sm ${mode === 'challenge' ? 'btn-primary' : ''}`}>Вызов</button>
                <button onClick={() => setMode('friendly')} className={`btn py-2 text-sm ${mode === 'friendly' ? 'btn-primary' : ''}`}>Дружеский</button>
              </div>
              <p className="text-xs opacity-50 mt-1">{mode === 'challenge' ? 'Влияет на Эло. Без отмены и подсказок.' : 'Не влияет на Эло. Разрешены откаты и подсказки.'}</p>
            </div>
            <div>
              <label className="text-xs font-bold uppercase opacity-60">Твой цвет</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button onClick={() => setColor('w')} className={`btn py-2 text-sm flex items-center justify-center gap-2 ${color === 'w' ? 'btn-primary' : ''}`}>
                  <span className="inline-block w-4 h-4 rounded-full" style={{ background: '#fff', border: '1px solid #999' }} /> Белые
                </button>
                <button onClick={() => setColor('b')} className={`btn py-2 text-sm flex items-center justify-center gap-2 ${color === 'b' ? 'btn-primary' : ''}`}>
                  <span className="inline-block w-4 h-4 rounded-full" style={{ background: '#111' }} /> Чёрные
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold uppercase opacity-60">Контроль времени</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {[['Пуля', 60], ['Блиц', 180], ['Рапид', 600], ['15 мин', 900], ['∞', 0]].map(([l, v]) => (
                  <button key={l as string} onClick={() => setTc(v as number)} className={`btn py-1.5 text-xs ${tc === v ? 'btn-primary' : ''}`}>{l}</button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={coach} onChange={e => setCoach(e.target.checked)} className="accent-[#81b64c] w-4 h-4" />
              Тренер комментирует ходы
            </label>
            <button onClick={begin} disabled={!bot} className="btn-primary w-full py-3 disabled:opacity-40">
              {bot ? `Играть против ${bot.name} (${bot.elo})` : 'Выбери соперника'}
            </button>
          </div>
          {bot && (
            <div className="panel p-4">
              <div className="flex items-center gap-3">
                <Avatar bot={bot} size={52} />
                <div>
                  <div className="font-bold">{bot.name}</div>
                  <div className="text-xs opacity-60">{bot.title} · {bot.style}</div>
                  <div className="text-xs">Skill {bot.skillLevel}/20 · глубина {bot.depth}{bot.blunderRate > 0 ? ` · зевки ${(bot.blunderRate * 100).toFixed(0)}%` : ''}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

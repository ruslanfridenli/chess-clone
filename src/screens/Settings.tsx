import { useState } from 'react';
import { useApp } from '../components/ui';
import { resetProfile } from '../lib/storage';

export default function Settings() {
  const { setPage, profile, updateProfile } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const themes: Record<string, { name: string; light: string; dark: string }> = {
    green: { name: 'Классика', light: '#f0d9b5', dark: '#b58863' },
    blue: { name: 'Синяя', light: '#dee3e6', dark: '#8ca2ad' },
    gray: { name: 'Серая', light: '#e8e8e8', dark: '#7a7a7a' },
    brown: { name: 'Коричневая', light: '#f0d9b5', dark: '#9e7c54' },
  };

  const applyTheme = (key: string) => {
    updateProfile({ boardTheme: key });
    const t = themes[key];
    document.documentElement.style.setProperty('--sq-light', t.light);
    document.documentElement.style.setProperty('--sq-dark', t.dark);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <header className="flex items-center justify-between">
        <button onClick={() => setPage('home')} className="btn px-4 py-2">← Назад</button>
        <h1 className="text-xl font-black">Настройки</h1>
        <div className="w-16" />
      </header>

      <div className="panel p-5 space-y-5">
        <div>
          <label className="text-xs font-bold uppercase opacity-60">Имя игрока</label>
          <input
            value={profile.name}
            onChange={e => updateProfile({ name: e.target.value })}
            className="mt-1 w-full rounded-lg px-3 py-2 text-sm font-semibold"
            style={{ background: '#3d3b38', color: '#fff', border: '1px solid #57534e' }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-sm">Звуковые эффекты</div>
            <div className="text-xs opacity-60">Ходы, взятия, шах, мат</div>
          </div>
          <button
            onClick={() => updateProfile({ sound: !profile.sound })}
            className={`w-12 h-6 rounded-full relative transition-colors ${profile.sound ? 'bg-[#81b64c]' : 'bg-[#57534e]'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${profile.sound ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-sm">Тренер по умолчанию</div>
            <div className="text-xs opacity-60">Комментарии во время игры</div>
          </div>
          <button
            onClick={() => updateProfile({ coachEnabled: !profile.coachEnabled })}
            className={`w-12 h-6 rounded-full relative transition-colors ${profile.coachEnabled ? 'bg-[#81b64c]' : 'bg-[#57534e]'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${profile.coachEnabled ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>

        <div>
          <label className="text-xs font-bold uppercase opacity-60">Тема доски</label>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {Object.entries(themes).map(([k, t]) => (
              <button key={k} onClick={() => applyTheme(k)} className={`rounded-lg p-2 text-xs font-bold border-2 ${profile.boardTheme === k ? 'border-[#81b64c]' : 'border-transparent'}`}>
                <div className="grid grid-cols-2 gap-0.5 rounded overflow-hidden mb-1">
                  <div style={{ background: t.light, height: 18 }} />
                  <div style={{ background: t.dark, height: 18 }} />
                  <div style={{ background: t.dark, height: 18 }} />
                  <div style={{ background: t.light, height: 18 }} />
                </div>
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-[#57534e]">
          <div className="font-bold text-sm mb-2">Данные</div>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="btn px-4 py-2 text-sm text-red-400">Сбросить весь прогресс</button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => { resetProfile(); setConfirmReset(false); }} className="btn px-4 py-2 text-sm bg-red-600 text-white">Точно сбросить?</button>
              <button onClick={() => setConfirmReset(false)} className="btn px-4 py-2 text-sm">Отмена</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

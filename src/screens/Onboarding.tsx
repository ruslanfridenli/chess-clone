import { useState } from 'react';

export default function Onboarding({ onDone }: { onDone: (name: string, elo: number) => void }) {
  const [name, setName] = useState('Игрок');
  const [elo, setElo] = useState(800);
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="panel max-w-md w-full p-8 text-center space-y-6">
        <div className="flex justify-center">
          <svg viewBox="0 0 45 45" className="w-16 h-16"><rect width="45" height="45" rx="8" fill="#81b64c"/><path d="M22.5 11c-2.5 0-4.5 2-4.5 4.5 0 1.5.8 2.8 2 3.5l-1 6h7l-1-6c1.2-.7 2-2 2-3.5 0-2.5-2-4.5-4.5-4.5z" fill="#fff"/><rect x="15" y="27" width="15" height="3" rx="1.5" fill="#fff"/><rect x="17" y="32" width="11" height="3" rx="1.5" fill="#fff"/></svg>
        </div>
        <h1 className="text-2xl font-black">Добро пожаловать!</h1>
        <p className="text-sm opacity-70">Локальная оффлайн-шахматная платформа</p>
        <div className="text-left space-y-4">
          <div>
            <label className="text-xs font-bold uppercase opacity-60">Имя игрока</label>
            <input value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-lg px-3 py-2 text-sm font-semibold" style={{ background: '#3d3b38', color: '#fff', border: '1px solid #57534e' }} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase opacity-60">Стартовый рейтинг Эло</label>
            <div className="flex items-center gap-3 mt-1">
              <input type="range" min={400} max={1600} step={50} value={elo} onChange={e => setElo(+e.target.value)} className="flex-1 accent-[#81b64c]" />
              <span className="font-black text-lg w-14 text-right">{elo}</span>
            </div>
          </div>
        </div>
        <button onClick={() => onDone(name || 'Игрок', elo)} className="btn-primary w-full py-3">Начать играть</button>
      </div>
    </div>
  );
}

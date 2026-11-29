import { useState } from 'react';
import { useApp } from '../components/ui';
import Board from '../components/Board';

interface Lesson {
  id: string;
  title: string;
  minutes: number;
  desc: string;
  fen?: string;
  body: string[];
  interactive?: { question: string; options: string[]; answer: number; explain: string }[];
}

const LESSONS: Lesson[] = [
  {
    id: 'mate-queen', title: 'Мат ферзём', minutes: 3, desc: 'Как поставить мат одной фигурой',
    body: [
      'Ферзь — самая сильная фигура. Он ходит как ладья и слон вместе.',
      'Чтобы поставить мат ферзём, нужно: 1) загнать короля к краю, 2) отрезать ему путь к отступлению, 3) дать шах.',
      'Классический паттерн: король на краю доски + ферзь рядом + защитник поля отступления.',
    ],
    interactive: [
      { question: 'Король белых на h8, свои пешки g7 h7. Куда поставить ферзя для мата?', options: ['Qh5', 'Qh6', 'Qf6', 'Qg8'], answer: 1, explain: 'Qh6# — ферзь контролирует h7 и g7, королю некуда бежать.' },
    ],
  },
  {
    id: 'mate-rooks', title: 'Мат двумя ладьями', minutes: 4, desc: 'Лестница из ладей',
    body: [
      'Две ладьи ставят мат «лесенкой»: одна отрезает горизонтали, вторая даёт шах по вертикали.',
      'Король загоняется на край доски, затем ладьи чередуются.',
      'Это один из важнейших эндшпильных навыков.',
    ],
    interactive: [
      { question: 'Король на a8, ладьи на a7 и h1. Как ставить мат?', options: ['Rh8+ сразу', 'Сначала Ra8# если возможно', 'Лестница: Ra7+ Kb8 Rh8+ и т.д.'], answer: 2, explain: 'Ладья на a7 уже контролирует 7-ю горизонталь — король идёт по 8-й, ладьи чередуются.' },
    ],
  },
  {
    id: 'forks', title: 'Вилки', minutes: 5, desc: 'Атака двух фигур одним ходом',
    body: [
      'Вилка — ход, атакующий две или более фигуры соперника одновременно.',
      'Чаще всего вилки делают конём (он атакует не по линиям) и пешкой.',
      'Ищи клетки, откуда конь бьёт две дорогие фигуры сразу.',
    ],
    interactive: [
      { question: 'Конь на g5, у чёрных король e8 и ферзь h5. Есть ли вилка?', options: ['Нет', 'Да, Nf7+ или Ne6+... на самом деле Nf6+ бьёт e8 и h5', 'Только если пойдёт Nf3'], answer: 1, explain: 'Nf6+ — конь даёт шах королю e8 и одновременно атакует ферзя h5.' },
    ],
  },
  {
    id: 'pins', title: 'Связки', minutes: 5, desc: 'Фигура не может ходить',
    body: [
      'Связка — когда фигура закрывает линию атаки на более ценную фигуру позади.',
      'Связанная фигура не может ходить (кроме случаев, когда это не открывает шах).',
      'Абсолютная связка: слон связан с королём — он вообще не может ходить.',
    ],
    interactive: [
      { question: 'Белый слон b5, чёрный конь c6, король e8 на одной диагонали. Что можно сделать с конём?', options: ['Свободно ходить', 'Ничего — он связан', 'Бить слона'], answer: 1, explain: 'Конь c6 связан: если он уйдёт, слон b5 откроет линию на короля e8.' },
    ],
  },
  {
    id: 'hanging', title: 'Висячие фигуры', minutes: 4, desc: 'Наказание за зевки',
    body: [
      'Висячая фигура — фигура, которую можно взять без последствий.',
      'Перед каждым ходом проверяй: не оставил ли ты фигуру без защиты?',
      'Фигуры без защиты — частая причина поражений у новичков.',
    ],
  },
  {
    id: 'endgame-pawn', title: 'Король и пешка', minutes: 6, desc: 'Проведение пешки в ферзи',
    body: [
      'В эндшпиле король — активная боевая единица: он должен поддерживать свою пешку.',
      'Правило квадрата: если король соперника не может догнать пешку — она проходит.',
      'Пешка на 7-й горизонтали часто решает партию.',
    ],
  },
];

export default function Lessons() {
  const { setPage } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const [quizIdx, setQuizIdx] = useState<Record<string, number>>({});
  const [quizScore, setQuizScore] = useState<Record<string, number>>({});

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <header className="flex items-center justify-between">
        <button onClick={() => setPage('home')} className="btn px-4 py-2">← Назад</button>
        <h1 className="text-xl font-black">Обучение</h1>
        <div className="w-16" />
      </header>
      {LESSONS.map(l => (
        <div key={l.id} className="panel overflow-hidden">
          <button onClick={() => setOpen(open === l.id ? null : l.id)} className="w-full p-4 text-left flex items-center justify-between">
            <div>
              <div className="font-bold">{l.title}</div>
              <div className="text-xs opacity-60">{l.desc} · ~{l.minutes} мин</div>
            </div>
            <span className="text-xl">{open === l.id ? '▲' : '▼'}</span>
          </button>
          {open === l.id && (
            <div className="px-4 pb-4 space-y-3 border-t border-[#57534e] pt-3">
              {l.fen && <div className="w-64 mx-auto"><Board fen={l.fen} orientation="w" interactive={false} /></div>}
              {l.body.map((b, i) => <p key={i} className="text-sm leading-relaxed opacity-90">{b}</p>)}
              {l.interactive?.map((q, qi) => {
                const answered = quizIdx[l.id] === qi;
                return (
                  <div key={qi} className="rounded-lg p-3" style={{ background: '#3d3b38' }}>
                    <div className="text-sm font-bold mb-2">❓ {q.question}</div>
                    <div className="space-y-1.5">
                      {q.options.map((o, oi) => (
                        <button
                          key={oi}
                          disabled={answered}
                          onClick={() => {
                            setQuizIdx(s => ({ ...s, [l.id]: qi }));
                            if (oi === q.answer) setQuizScore(s => ({ ...s, [l.id]: (s[l.id] ?? 0) + 1 }));
                          }}
                          className={`w-full text-left text-sm px-3 py-2 rounded-lg border ${answered && oi === q.answer ? 'border-[#81b64c] bg-[#81b64c22]' : answered ? 'border-[#57534e] opacity-50' : 'border-[#57534e] hover:border-[#81b64c]'}`}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                    {answered && <p className="text-xs mt-2 text-[#81b64c]">{q.explain}</p>}
                  </div>
                );
              })}
              {(quizScore[l.id] ?? 0) > 0 && <div className="text-xs text-[#81b64c] font-bold">Правильных ответов: {quizScore[l.id]}</div>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

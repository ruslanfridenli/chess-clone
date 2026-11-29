export interface BotDef {
  id: string;
  name: string;
  title: string;
  elo: number;
  avatar: string; // emoji-free: short text glyph
  color: string; // avatar bg
  skillLevel: number; // 0-20 stockfish
  depth: number; // 1-15
  blunderRate: number; // 0..1 probability of random move
  style: string;
}

export const BOTS: BotDef[] = [
  // --- Новички (250-800) ---
  { id: 'b1', name: 'Пешка', title: 'Новичок', elo: 250, avatar: 'П', color: '#8a8f98', skillLevel: 0, depth: 1, blunderRate: 0.55, style: 'Случайные ходы' },
  { id: 'b2', name: 'Слонёнок', title: 'Новичок', elo: 400, avatar: 'С', color: '#7a9e4f', skillLevel: 1, depth: 1, blunderRate: 0.45, style: 'Пассивная игра' },
  { id: 'b3', name: 'Коник', title: 'Новичок', elo: 550, avatar: 'К', color: '#b0763a', skillLevel: 2, depth: 2, blunderRate: 0.35, style: 'Редкие зевки' },
  { id: 'b4', name: 'Ладейкин', title: 'Любитель', elo: 700, avatar: 'Л', color: '#5b7fa6', skillLevel: 3, depth: 2, blunderRate: 0.28, style: 'Защищается' },
  { id: 'b5', name: 'Ферзик', title: 'Любитель', elo: 850, avatar: 'Ф', color: '#a05a8a', skillLevel: 4, depth: 3, blunderRate: 0.2, style: 'Ищет взятия' },
  // --- Любители (1000-1600) ---
  { id: 'b6', name: 'Рокки', title: 'Любитель', elo: 1000, avatar: 'Р', color: '#6b8e5a', skillLevel: 5, depth: 4, blunderRate: 0.14, style: 'Базовые дебюты' },
  { id: 'b7', name: 'Гамбит', title: 'Любитель', elo: 1150, avatar: 'Г', color: '#8c5a3c', skillLevel: 6, depth: 5, blunderRate: 0.1, style: 'Атакует центр' },
  { id: 'b8', name: 'Шахматист', title: 'Любитель', elo: 1300, avatar: 'Ш', color: '#4f7fa6', skillLevel: 7, depth: 6, blunderRate: 0.08, style: 'Видит простые тактики' },
  { id: 'b9', name: 'Стратег', title: 'Любитель', elo: 1450, avatar: 'С', color: '#7d6ba8', skillLevel: 8, depth: 7, blunderRate: 0.06, style: 'Планирует' },
  { id: 'b10', name: 'Тактик', title: 'Кандидат', elo: 1600, avatar: 'Т', color: '#b8860b', skillLevel: 9, depth: 8, blunderRate: 0.04, style: 'Наказывает за ошибки' },
  // --- Продвинутые (1800-2500) ---
  { id: 'b11', name: 'Мастер Фортуны', title: 'Мастер', elo: 1800, avatar: 'М', color: '#3f7d5c', skillLevel: 11, depth: 9, blunderRate: 0.02, style: 'Агрессивный' },
  { id: 'b12', name: 'Гроссмейстерский внук', title: 'Мастер', elo: 2000, avatar: 'В', color: '#6a4f9e', skillLevel: 13, depth: 10, blunderRate: 0.01, style: 'Сильный расчёт' },
  { id: 'b13', name: 'Кандидат в мастера', title: 'Мастер', elo: 2200, avatar: 'К', color: '#9e4f4f', skillLevel: 15, depth: 11, blunderRate: 0.005, style: 'Точный эндшпиль' },
  { id: 'b14', name: 'Международный мастер', title: 'Мастер', elo: 2400, avatar: 'И', color: '#4f6b9e', skillLevel: 17, depth: 12, blunderRate: 0, style: 'Профи' },
  { id: 'b15', name: 'Гроссмейстер', title: 'Гроссмейстер', elo: 2550, avatar: 'Г', color: '#8a2f2f', skillLevel: 18, depth: 13, blunderRate: 0, style: 'Элита' },
  // --- Топ (2700-3200) ---
  { id: 'b16', name: 'Движок-8000', title: 'Движок', elo: 2800, avatar: 'Д', color: '#222', skillLevel: 20, depth: 14, blunderRate: 0, style: 'Максимальная сила' },
  { id: 'b17', name: 'Стокфиш Пр', title: 'Движок', elo: 3000, avatar: 'S', color: '#111827', skillLevel: 20, depth: 15, blunderRate: 0, style: 'Stockfish level 20' },
  { id: 'b18', name: 'Бог Шахмат', title: 'Легенда', elo: 3200, avatar: 'Б', color: '#b91c1c', skillLevel: 20, depth: 15, blunderRate: 0, style: 'Недостижимый' },
];

export function getBot(id: string): BotDef | undefined {
  return BOTS.find((b) => b.id === id);
}

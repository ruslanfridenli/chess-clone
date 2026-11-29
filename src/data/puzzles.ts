export interface Puzzle {
  id: number;
  name: string;
  category: 'mate1' | 'mate2' | 'mate3' | 'fork' | 'pin' | 'skewer' | 'discovered' | 'hanging' | 'promotion' | 'endgame';
  rating: number;
  fen: string;
  /** UCI moves: indices 0,2,4... are the player's moves; odd are opponent replies. */
  moves: string[];
}

export const PUZZLES: Puzzle[] = [
  // ===================== МАТ В 1 =====================
  { id: 1, name: 'Мат на последней горизонтали', category: 'mate1', rating: 400, fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', moves: ['a1a8'] },
  { id: 2, name: 'Ферзь с угла', category: 'mate1', rating: 800, fen: '6k1/8/7B/8/8/8/8/QR4K1 w - - 0 1', moves: ['a1g7'] },
  { id: 3, name: 'Защита слоном', category: 'mate1', rating: 500, fen: '6k1/6pp/8/8/2B5/8/R7/6K1 w - - 0 1', moves: ['a2a8'] },
  { id: 4, name: 'Ферзь на восьмую', category: 'mate1', rating: 600, fen: '6k1/6pp/8/8/8/8/8/4Q2K w - - 0 1', moves: ['e1e8'] },
  { id: 5, name: 'Ладья на последнюю', category: 'mate1', rating: 600, fen: '6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1', moves: ['e1e8'] },
  { id: 6, name: 'Ферзь и король', category: 'mate1', rating: 650, fen: '6k1/8/7K/8/8/8/1Q6/8 w - - 0 1', moves: ['b2g7'] },
  { id: 7, name: 'Ладья под защитой слона', category: 'mate1', rating: 700, fen: '7k/6pp/8/8/2B5/8/8/R5RK w - - 0 1', moves: ['a1a8'] },
  { id: 8, name: 'Взятие на последней', category: 'mate1', rating: 650, fen: 'r5k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', moves: ['a1a8'] },
  { id: 9, name: 'Ферзь и пешка', category: 'mate1', rating: 700, fen: '6k1/5ppp/8/8/8/8/8/3Q2K1 w - - 0 1', moves: ['d1d8'] },
  { id: 10, name: 'Урок Морфи', category: 'mate1', rating: 800, fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', moves: ['h5f7'] },
  { id: 11, name: 'Легендарный мат', category: 'mate1', rating: 900, fen: '2rr3k/pp3pp1/1nnqbN1p/3pN3/2pP4/2P3Q1/PPB4P/R5RK w - - 0 1', moves: ['g3g7'] },
  { id: 12, name: 'Ферзь и конь', category: 'mate1', rating: 850, fen: '6k1/6pp/8/5N2/8/8/8/6QK w - - 0 1', moves: ['g1g7'] },
  { id: 13, name: 'Ферзь и слон', category: 'mate1', rating: 900, fen: '6k1/6pp/7B/8/3Q4/8/8/7K w - - 0 1', moves: ['d4g7'] },
  { id: 14, name: 'Диагональный мат', category: 'mate1', rating: 850, fen: '6k1/8/7K/8/3Q4/8/8/8 w - - 0 1', moves: ['d4g7'] },

  // ===================== МАТ В 2 =====================
  { id: 20, name: 'Тихий ход конём', category: 'mate2', rating: 1000, fen: '6k1/6pp/8/6N1/3Q4/8/8/7K w - - 0 1', moves: ['g5e6', 'h7h6', 'd4g7'] },
  { id: 21, name: 'Ладейный удар', category: 'mate2', rating: 1050, fen: '6k1/6p1/6N1/8/2B5/6Q1/8/4R1K1 w - - 0 1', moves: ['e1e8', 'g8h7', 'e8h8'] },
  { id: 22, name: 'Отвлечение ладьи', category: 'mate2', rating: 1100, fen: 'r5k1/5ppp/8/8/Q7/8/8/4R1K1 w - - 0 1', moves: ['e1e8', 'a8e8', 'a4e8'] },

  // ===================== ВИЛКИ =====================
  { id: 30, name: 'Вилка на короля и ферзя', category: 'fork', rating: 700, fen: '4k3/8/8/3q4/6N1/8/8/4K3 w - - 0 1', moves: ['g4f6'] },
  { id: 31, name: 'Вилка на ладью', category: 'fork', rating: 750, fen: '4k3/pppp1p1p/8/7r/6N1/8/8/4K3 w - - 0 1', moves: ['g4f6', 'e8e7', 'f6h5'] },
  { id: 32, name: 'Вилка на слона', category: 'fork', rating: 800, fen: '4k3/pppp1p1p/8/3b4/6N1/8/8/4K3 w - - 0 1', moves: ['g4f6', 'e8e7', 'f6d5'] },
  { id: 33, name: 'Король и ладья', category: 'fork', rating: 850, fen: 'r3k3/pp3ppp/8/1N6/8/8/8/4K3 w - - 0 1', moves: ['b5c7', 'e8d7', 'c7a8'] },
  { id: 34, name: 'Вилка на короля и ферзя', category: 'fork', rating: 1000, fen: '4k3/ppp4p/8/7q/4N3/8/8/4K3 w - - 0 1', moves: ['e4f6', 'e8f7', 'f6h5'] },
  { id: 42, name: 'Вилка пешкой', category: 'fork', rating: 950, fen: '4k3/p1p1p1pp/2n1n3/8/3P4/8/8/4K3 w - - 0 1', moves: ['d4d5', 'c6d4', 'd5e6'] },

  // ===================== СВЯЗКИ =====================
  { id: 40, name: 'Связанная фигура', category: 'pin', rating: 700, fen: '4k3/p3pppp/2n5/1B6/8/8/8/4K3 w - - 0 1', moves: ['b5c6'] },
  { id: 41, name: 'Связанный слон', category: 'pin', rating: 900, fen: '4k3/pppp1ppp/4b3/8/3P4/8/8/4R1K1 w - - 0 1', moves: ['d4d5', 'e8d8', 'd5e6'] },

  // ===================== ВСКРЫТЫЕ АТАКИ / РАЗВЯЗКИ =====================
  { id: 50, name: 'Вскрытая атака', category: 'discovered', rating: 850, fen: '7k/p1p1p2p/2r5/4N3/8/1B6/8/4K3 w - - 0 1', moves: ['e5c6'] },
  { id: 51, name: 'Конь с открытием', category: 'discovered', rating: 950, fen: '7k/p1p1p2p/2n5/8/3N4/1B6/8/4K3 w - - 0 1', moves: ['d4c6'] },
  { id: 52, name: 'Ферзь на линию', category: 'skewer', rating: 900, fen: '3q4/8/8/3k4/4Q3/4P3/8/4K3 w - - 0 1', moves: ['e4d4', 'd5c6', 'd4d8'] },
  { id: 53, name: 'Ладейная связка', category: 'skewer', rating: 950, fen: '3q4/8/8/3k4/8/8/8/R3K3 w - - 0 1', moves: ['a1d1', 'd5c6', 'd1d8'] },

  // ===================== БЕСПЛАТНЫЕ ФИГУРЫ =====================
  { id: 60, name: 'Конь без защиты', category: 'hanging', rating: 400, fen: '4k3/pppppppp/8/8/3n4/2P5/8/4K3 w - - 0 1', moves: ['c3d4'] },
  { id: 61, name: 'Ладья под боем', category: 'hanging', rating: 500, fen: '4k3/pppppppp/8/8/8/2r5/1P6/4K3 w - - 0 1', moves: ['b2c3'] },
  { id: 62, name: 'Конь на краю', category: 'hanging', rating: 450, fen: '4k3/pppppppp/8/8/8/1n6/PP1P4/4K3 w - - 0 1', moves: ['a2b3'] },
  { id: 63, name: 'Конь на e4', category: 'hanging', rating: 500, fen: '4k3/pppppppp/8/8/4n3/5P2/8/4K3 w - - 0 1', moves: ['f3e4'] },
  { id: 64, name: 'Слон без защиты', category: 'hanging', rating: 500, fen: '4k3/pppppppp/8/2b5/1P6/8/8/4K3 w - - 0 1', moves: ['b4c5'] },
  { id: 65, name: 'Слон на g5', category: 'hanging', rating: 600, fen: '4k3/pppppppp/8/6b1/7P/8/8/4K3 w - - 0 1', moves: ['h4g5'] },
  { id: 66, name: 'Конь на g4', category: 'hanging', rating: 600, fen: '6k1/6pp/8/8/6n1/7P/8/6K1 w - - 0 1', moves: ['h3g4'] },
  { id: 67, name: 'Конь на b5', category: 'hanging', rating: 550, fen: '4k3/1ppppppp/8/1n6/P7/8/8/4K3 w - - 0 1', moves: ['a4b5'] },
  { id: 68, name: 'Ладья на h4', category: 'hanging', rating: 650, fen: '7k/6pp/8/8/7r/6P1/8/6K1 w - - 0 1', moves: ['g3h4'] },
  { id: 69, name: 'Слон на h6', category: 'hanging', rating: 700, fen: '7k/5p1p/7b/6P1/8/8/8/6K1 w - - 0 1', moves: ['g5h6'] },
  { id: 70, name: 'Конь на e5', category: 'hanging', rating: 600, fen: '4k3/ppp2ppp/8/4n3/3P4/8/8/4K3 w - - 0 1', moves: ['d4e5'] },
  { id: 71, name: 'Король забирает ладью', category: 'hanging', rating: 500, fen: '4k3/p6p/8/8/8/8/P3r2P/4K3 w - - 0 1', moves: ['e1e2'] },
  { id: 72, name: 'Слон на b3', category: 'hanging', rating: 550, fen: '4k3/pppppppp/8/8/8/1b6/P7/4K3 w - - 0 1', moves: ['a2b3'] },
  { id: 73, name: 'Слон на f5', category: 'hanging', rating: 600, fen: '4k3/pppppppp/8/5b2/4P3/8/8/4K3 w - - 0 1', moves: ['e4f5'] },
  { id: 74, name: 'Слон на d5', category: 'hanging', rating: 600, fen: '4k3/ppp2ppp/8/3b4/2P5/8/8/4K3 w - - 0 1', moves: ['c4d5'] },
  { id: 75, name: 'Конь на b6', category: 'hanging', rating: 650, fen: '4k3/pp2pppp/1n6/P7/8/8/8/4K3 w - - 0 1', moves: ['a5b6'] },

  // ===================== ЭНДШПИЛЬ =====================
  { id: 80, name: 'Восьмая горизонталь', category: 'promotion', rating: 800, fen: '2k5/P7/8/8/8/8/8/K7 w - - 0 1', moves: ['a7a8q'] },
];

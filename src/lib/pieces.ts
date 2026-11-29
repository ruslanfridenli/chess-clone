import wK from '../assets/pieces/wK.svg?raw';
import wQ from '../assets/pieces/wQ.svg?raw';
import wR from '../assets/pieces/wR.svg?raw';
import wB from '../assets/pieces/wB.svg?raw';
import wN from '../assets/pieces/wN.svg?raw';
import wP from '../assets/pieces/wP.svg?raw';
import bK from '../assets/pieces/bK.svg?raw';
import bQ from '../assets/pieces/bQ.svg?raw';
import bR from '../assets/pieces/bR.svg?raw';
import bB from '../assets/pieces/bB.svg?raw';
import bN from '../assets/pieces/bN.svg?raw';
import bP from '../assets/pieces/bP.svg?raw';

const PIECES: Record<string, string> = {
  wK, wQ, wR, wB, wN, wP,
  bK, bQ, bR, bB, bN, bP,
};

export function pieceSvg(color: 'w' | 'b', type: string): string {
  return PIECES[color + type] ?? '';
}

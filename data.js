const ROWS = 6;
const COLS = 10;
const VIP_EXTRA = 30;

const VIP_ROWS = [2, 3];
const VIP_COLS = [3, 4, 5, 6];

const MOVIES = [
  { id: 1, title: 'Dune: Part Three',       time: '18:00', price: 80, genre: 'SF',       letter: 'D', color: '#faeeda', textColor: '#854f0b' },
  { id: 2, title: 'The Grand Budapest',     time: '20:30', price: 75, genre: 'Comedie',  letter: 'G', color: '#fbeaf0', textColor: '#72243e' },
  { id: 3, title: 'Inception Reloaded',     time: '15:30', price: 70, genre: 'Thriller', letter: 'I', color: '#e6f1fb', textColor: '#0c447c' },
  { id: 4, title: 'Studio Ghibli Marathon', time: '12:00', price: 60, genre: 'Animatie', letter: 'S', color: '#e1f5ee', textColor: '#085041' }
];

function isVipSeat(row, col) {
  return VIP_ROWS.includes(row) && VIP_COLS.includes(col);
}

function generateInitialTakenSeats() {
  const taken = new Set();
  const count = 8 + Math.floor(Math.random() * 8);
  while (taken.size < count) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    taken.add(r + ',' + c);
  }
  return taken;
}

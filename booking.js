function seatLabel(row, col) {
  return String.fromCharCode(65 + row) + (col + 1);
}

function parseSeatKey(key) {
  const parts = key.split(',');
  return { row: parseInt(parts[0]), col: parseInt(parts[1]) };
}

function calculateTotal(selected, moviePrice) {
  let total = 0;
  for (const key of selected) {
    const pos = parseSeatKey(key);
    total += moviePrice;
    if (isVipSeat(pos.row, pos.col)) {
      total += VIP_EXTRA;
    }
  }
  return total;
}

function validateBooking(selected, taken) {
  if (selected.size === 0) {
    return { valid: false, error: 'Trebuie sa alegi cel putin un loc.' };
  }
  for (const seat of selected) {
    if (taken.has(seat)) {
      return { valid: false, error: 'Locul ' + seat + ' este deja ocupat.' };
    }
  }
  return { valid: true };
}

function findFirstFreeSeat(taken) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = r + ',' + c;
      if (!taken.has(key)) {
        return { row: r, col: c, label: seatLabel(r, c) };
      }
    }
  }
  return null;
}

function countFreeSeats(taken) {
  return ROWS * COLS - taken.size;
}

function sortMovies(movies, criterion) {
  const sorted = [...movies];
  if (criterion === 'time') {
    sorted.sort(function(a, b) {
      return a.time.localeCompare(b.time);
    });
  } else if (criterion === 'price') {
    sorted.sort(function(a, b) {
      return a.price - b.price;
    });
  } else if (criterion === 'title') {
    sorted.sort(function(a, b) {
      return a.title.localeCompare(b.title);
    });
  }
  return sorted;
}

function generateBookingId(existing) {
  const next = existing.length + 1;
  let str = String(next);
  while (str.length < 3) {
    str = '0' + str;
  }
  return 'REZ-' + str;
}

function createBooking(movie, selected, existing) {
  const seats = [];
  for (const key of selected) {
    const pos = parseSeatKey(key);
    seats.push(seatLabel(pos.row, pos.col));
  }
  seats.sort();

  const now = new Date();
  const dateStr = now.toLocaleString('ro-RO', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

  return {
    id: generateBookingId(existing),
    movieId: movie.id,
    movieTitle: movie.title,
    time: movie.time,
    seats: seats,
    seatKeys: [...selected],
    total: calculateTotal(selected, movie.price),
    date: dateStr
  };
}

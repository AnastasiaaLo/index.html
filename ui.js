const SCREEN_TITLES = {
  menu: 'Meniu principal',
  movies: 'Filme disponibile',
  hall: 'Alege locurile',
  history: 'Istoric rezervari'
};

function showScreen(name) {
  const screens = ['menu', 'movies', 'hall', 'history'];
  for (const s of screens) {
    const el = document.getElementById('screen-' + s);
    if (s === name) {
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }
  const navButtons = document.querySelectorAll('.nav-btn');
  for (const b of navButtons) {
    if (b.dataset.screen === name) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  }
  document.getElementById('screen-title').textContent = SCREEN_TITLES[name];
}

function renderMovies(criterion, onSelect) {
  const sorted = sortMovies(MOVIES, criterion);

  const sortButtons = document.querySelectorAll('.sort-btn');
  for (const b of sortButtons) {
    if (b.dataset.sort === criterion) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  }

  const container = document.getElementById('movies-list');
  container.innerHTML = '';

  for (const m of sorted) {
    const free = countFreeSeats(appState.hallState[m.id].taken);
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.innerHTML =
      '<div class="movie-poster" style="background:' + m.color + '; color:' + m.textColor + ';">' + m.letter + '</div>' +
      '<div class="movie-info">' +
        '<div class="movie-title">' + m.title + '</div>' +
        '<div class="movie-meta">' + m.time + ' · ' + m.genre + ' · ' + free + '/' + (ROWS * COLS) + ' libere</div>' +
      '</div>' +
      '<div class="movie-right">' +
        '<div class="movie-price">' + m.price + ' lei</div>' +
        '<button class="btn-select" data-id="' + m.id + '">Alege</button>' +
      '</div>';
    container.appendChild(card);
  }

  const selectButtons = container.querySelectorAll('.btn-select');
  for (const b of selectButtons) {
    b.addEventListener('click', function() {
      const id = parseInt(b.dataset.id);
      let movie = null;
      for (const m of MOVIES) {
        if (m.id === id) {
          movie = m;
          break;
        }
      }
      onSelect(movie);
    });
  }
}

function renderHall(movie, onSeatClick) {
  if (!movie) {
    document.getElementById('hall-info').classList.remove('hidden');
    document.getElementById('hall-content').classList.add('hidden');
    return;
  }

  const hall = appState.hallState[movie.id];
  const free = countFreeSeats(hall.taken);

  document.getElementById('hall-info').innerHTML =
    '<strong>' + movie.title + '</strong> · ' + movie.time + ' · ' +
    movie.price + ' lei (VIP +' + VIP_EXTRA + ' lei) · ' + free + ' locuri libere';
  document.getElementById('hall-content').classList.remove('hidden');

  const grid = document.getElementById('seat-grid');
  grid.style.gridTemplateColumns = 'auto repeat(' + COLS + ', 32px) auto';
  grid.innerHTML = '';

  for (let r = 0; r < ROWS; r++) {
    const labelLeft = document.createElement('div');
    labelLeft.className = 'row-label';
    labelLeft.textContent = String.fromCharCode(65 + r);
    grid.appendChild(labelLeft);

    for (let c = 0; c < COLS; c++) {
      const seat = document.createElement('button');
      seat.className = 'seat';
      const key = r + ',' + c;

      if (isVipSeat(r, c)) seat.classList.add('vip');
      if (hall.taken.has(key)) {
        seat.classList.add('taken');
        seat.disabled = true;
      }
      if (hall.selected.has(key)) seat.classList.add('selected');

      seat.textContent = c + 1;
      seat.title = seatLabel(r, c);
      seat.addEventListener('click', function() {
        onSeatClick(key);
      });
      grid.appendChild(seat);
    }

    const labelRight = document.createElement('div');
    labelRight.className = 'row-label';
    labelRight.textContent = String.fromCharCode(65 + r);
    grid.appendChild(labelRight);
  }
}

function updateSummary(movie) {
  if (!movie) return;
  const hall = appState.hallState[movie.id];

  const labels = [];
  for (const key of hall.selected) {
    const pos = parseSeatKey(key);
    labels.push(seatLabel(pos.row, pos.col));
  }
  labels.sort();

  const total = calculateTotal(hall.selected, movie.price);

  document.getElementById('selected-list').textContent = labels.length ? labels.join(', ') : '—';
  document.getElementById('total-price').textContent = total + ' lei';
  document.getElementById('confirm-btn').disabled = labels.length === 0;
}

function renderHistory(bookings) {
  const empty = document.getElementById('history-empty');
  const list = document.getElementById('history-list');

  if (bookings.length === 0) {
    empty.classList.remove('hidden');
    list.classList.add('hidden');
    return;
  }

  empty.classList.add('hidden');
  list.classList.remove('hidden');
  list.innerHTML = '';

  const reversed = [...bookings].reverse();
  for (const b of reversed) {
    const card = document.createElement('div');
    card.className = 'booking-card';
    card.innerHTML =
      '<div class="booking-head"><span class="bold">' + b.movieTitle + '</span><span class="muted">' + b.id + '</span></div>' +
      '<div class="booking-meta">' + b.time + ' · ' + b.date + '</div>' +
      '<div class="booking-foot">' +
        '<span>Locuri: <strong>' + b.seats.join(', ') + '</strong></span>' +
        '<span class="total" style="font-size: 16px;">' + b.total + ' lei</span>' +
      '</div>';
    list.appendChild(card);
  }
}

function updateStats(bookings) {
  let totalFree = 0;
  for (const m of MOVIES) {
    totalFree += countFreeSeats(appState.hallState[m.id].taken);
  }
  document.getElementById('stat-films').textContent = MOVIES.length;
  document.getElementById('stat-free').textContent = totalFree;
  document.getElementById('stat-bookings').textContent = bookings.length;
}

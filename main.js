const appState = {
  hallState: {},
  bookings: [],
  currentMovie: null,
  currentSort: 'time'
};

function init() {
  const saved = loadHallState();
  if (saved) {
    appState.hallState = saved;
    for (const m of MOVIES) {
      if (!appState.hallState[m.id]) {
        appState.hallState[m.id] = {
          taken: generateInitialTakenSeats(),
          selected: new Set()
        };
      }
    }
  } else {
    for (const m of MOVIES) {
      appState.hallState[m.id] = {
        taken: generateInitialTakenSeats(),
        selected: new Set()
      };
    }
    saveHallState(appState.hallState);
  }

  appState.bookings = loadBookings();

  setupEventListeners();
  showScreen('menu');
  updateStats(appState.bookings);
}

function setupEventListeners() {
  const navButtons = document.querySelectorAll('[data-screen]');
  for (const b of navButtons) {
    b.addEventListener('click', function() {
      navigateTo(b.dataset.screen);
    });
  }

  const goButtons = document.querySelectorAll('[data-go]');
  for (const b of goButtons) {
    b.addEventListener('click', function() {
      navigateTo(b.dataset.go);
    });
  }

  const sortButtons = document.querySelectorAll('.sort-btn');
  for (const b of sortButtons) {
    b.addEventListener('click', function() {
      appState.currentSort = b.dataset.sort;
      renderMovies(appState.currentSort, onMovieSelected);
    });
  }

  document.getElementById('confirm-btn').addEventListener('click', confirmBooking);
}

function navigateTo(screen) {
  showScreen(screen);
  if (screen === 'movies') {
    renderMovies(appState.currentSort, onMovieSelected);
  } else if (screen === 'hall') {
    renderHall(appState.currentMovie, onSeatClick);
    updateSummary(appState.currentMovie);
  } else if (screen === 'history') {
    renderHistory(appState.bookings);
  } else if (screen === 'menu') {
    updateStats(appState.bookings);
  }
}

function onMovieSelected(movie) {
  appState.currentMovie = movie;
  if (appState.hallState[movie.id]) {
    appState.hallState[movie.id].selected.clear();
  }
  navigateTo('hall');
}

function onSeatClick(key) {
  const movie = appState.currentMovie;
  const selected = appState.hallState[movie.id].selected;

  if (selected.has(key)) {
    selected.delete(key);
  } else {
    selected.add(key);
  }

  renderHall(movie, onSeatClick);
  updateSummary(movie);
}

function confirmBooking() {
  const movie = appState.currentMovie;
  if (!movie) return;

  const hall = appState.hallState[movie.id];

  const check = validateBooking(hall.selected, hall.taken);
  if (!check.valid) {
    alert(check.error);
    return;
  }

  const booking = createBooking(movie, hall.selected, appState.bookings);
  appState.bookings.push(booking);

  for (const k of booking.seatKeys) {
    hall.taken.add(k);
  }
  hall.selected.clear();

  saveBookings(appState.bookings);
  saveHallState(appState.hallState);

  alert('Rezervare confirmata: ' + booking.id + '\nTotal: ' + booking.total + ' lei');
  navigateTo('history');
}

document.addEventListener('DOMContentLoaded', init);

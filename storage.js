function saveBookings(bookings) {
  localStorage.setItem('bookings', JSON.stringify(bookings));
}

function loadBookings() {
  const data = localStorage.getItem('bookings');
  if (data) {
    return JSON.parse(data);
  }
  return [];
}

function saveHallState(hallState) {
  const obj = {};
  for (const id in hallState) {
    obj[id] = { taken: [...hallState[id].taken] };
  }
  localStorage.setItem('hall', JSON.stringify(obj));
}

function loadHallState() {
  const data = localStorage.getItem('hall');
  if (!data) return null;
  const parsed = JSON.parse(data);
  const result = {};
  for (const id in parsed) {
    result[id] = {
      taken: new Set(parsed[id].taken),
      selected: new Set()
    };
  }
  return result;
}

function clearAllData() {
  localStorage.removeItem('bookings');
  localStorage.removeItem('hall');
}

const hotel = [];
const MAX_FLOORS = 10;

// Initialize hotel structure
function initHotel() {
  hotel.length = 0;

  for (let floor = 1; floor <= MAX_FLOORS; floor++) {
    const rooms = [];
    const roomCount = floor === 10 ? 7 : 10;

    for (let i = 1; i <= roomCount; i++) {
      rooms.push({
        roomNumber: floor * 100 + i,
        floor,
        position: i,
        booked: false
      });
    }
    hotel.push(rooms);
  }
  renderHotel();
}

// Render hotel UI
function renderHotel(selectedRooms = []) {
  const container = document.getElementById("hotel");
  container.innerHTML = "";

  for (let f = hotel.length - 1; f >= 0; f--) {
    const floorDiv = document.createElement("div");
    floorDiv.className = "floor";

    hotel[f].forEach(room => {
      const roomDiv = document.createElement("div");
      roomDiv.className = "room";

      if (selectedRooms.includes(room.roomNumber)) {
        roomDiv.classList.add("selected");
      } else if (room.booked) {
        roomDiv.classList.add("booked");
      } else {
        roomDiv.classList.add("available");
      }

      roomDiv.textContent = room.roomNumber;
      floorDiv.appendChild(roomDiv);
    });

    container.appendChild(floorDiv);
  }
}

// Booking logic
function bookRooms() {
  const k = Number(document.getElementById("roomCount").value);
  if (k < 1 || k > 5) {
    alert("You can book 1 to 5 rooms only");
    return;
  }

  const availableRooms = hotel.flat().filter(r => !r.booked);
  if (availableRooms.length < k) {
    alert("Not enough rooms available");
    return;
  }

  let bestSelection = null;
  let minTime = Infinity;

  // Same-floor priority
  hotel.forEach(floorRooms => {
    const free = floorRooms.filter(r => !r.booked);
    if (free.length >= k) {
      for (let i = 0; i <= free.length - k; i++) {
        const window = free.slice(i, i + k);
        const time = window[window.length - 1].position - window[0].position;
        if (time < minTime) {
          minTime = time;
          bestSelection = window;
        }
      }
    }
  });

  // Multi-floor fallback
  if (!bestSelection) {
    const sorted = [...availableRooms].sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.position - b.position;
    });

    for (let i = 0; i <= sorted.length - k; i++) {
      const group = sorted.slice(i, i + k);
      const floors = group.map(r => r.floor);
      const positions = group.map(r => r.position);

      const time =
        (Math.max(...floors) - Math.min(...floors)) * 2 +
        (Math.max(...positions) - Math.min(...positions));

      if (time < minTime) {
        minTime = time;
        bestSelection = group;
      }
    }
  }

  bestSelection.forEach(r => (r.booked = true));
  renderHotel(bestSelection.map(r => r.roomNumber));
}

// Random occupancy
function generateRandomOccupancy() {
  hotel.flat().forEach(r => (r.booked = Math.random() < 0.3));
  renderHotel();
}

// Reset
function resetAll() {
  hotel.flat().forEach(r => (r.booked = false));
  renderHotel();
}

initHotel();

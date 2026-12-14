/* ==========================================
   DATA STORE & INITIAL STATE
   ========================================== */
const INITIAL_CARS = [
  {
    id: "car_1",
    make: "Tesla",
    model: "Model S Plaid",
    year: 2024,
    price: 89990,
    body: "Sedan",
    fuel: "Electric",
    hp: 1020,
    acceleration: "1.99s",
    image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80",
    description: "Tri-Motor All-Wheel Drive with torque vectoring and three independent rotors."
  },
  {
    id: "car_2",
    make: "Porsche",
    model: "Taycan Turbo S",
    year: 2024,
    price: 148500,
    body: "Sedan",
    fuel: "Electric",
    hp: 750,
    acceleration: "2.6s",
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80",
    description: "Pure emotional sports car dynamics combined with groundbreaking electric performance."
  },
  {
    id: "car_3",
    make: "BMW",
    model: "X7 M60i",
    year: 2023,
    price: 108900,
    body: "SUV",
    fuel: "Gasoline",
    hp: 523,
    acceleration: "4.5s",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80",
    description: "Full-sized luxury SUV featuring a 4.4-liter BMW M TwinPower Turbo V8 engine."
  },
  {
    id: "car_4",
    make: "Ford",
    model: "F-150 Lightning",
    year: 2024,
    price: 69995,
    body: "Truck",
    fuel: "Electric",
    hp: 580,
    acceleration: "3.8s",
    image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
    description: "100% electric pickup truck with iconic capability, technology, and zero emissions."
  },
  {
    id: "car_5",
    make: "Audi",
    model: "RS e-tron GT",
    year: 2024,
    price: 106500,
    body: "Coupe",
    fuel: "Electric",
    hp: 637,
    acceleration: "3.1s",
    image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=800&q=80",
    description: "Grand touring electric masterpiece with dual synchronous motors and launch control."
  }
];

// Load State from LocalStorage or Defaults
let cars = JSON.parse(localStorage.getItem('apex_cars')) || INITIAL_CARS;
let bookings = JSON.parse(localStorage.getItem('apex_bookings')) || [];

// Save Helper
function saveData() {
  localStorage.setItem('apex_cars', JSON.stringify(cars));
  localStorage.setItem('apex_bookings', JSON.stringify(bookings));
}

/* ==========================================
   NAVIGATION & UI CONTROLLER
   ========================================== */
function navTo(pageId) {
  document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
  
  document.getElementById(`page-${pageId}`).classList.add('active');
  document.getElementById(`nav-${pageId}`).classList.add('active');

  if (pageId === 'bookings') renderUserBookings();
  if (pageId === 'admin') renderAdminDashboard();
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'info-circle';
  if (type === 'success') icon = 'check-circle';
  if (type === 'danger') icon = 'exclamation-circle';

  toast.innerHTML = `<i class="fa-solid fa-${icon}"></i> ${message}`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

/* ==========================================
   INVENTORY CATALOG & FILTERS
   ========================================== */
function renderInventory() {
  const grid = document.getElementById('inventoryGrid');
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const bodyFilter = document.getElementById('bodyFilter').value;
  const fuelFilter = document.getElementById('fuelFilter').value;
  const maxPrice = Number(document.getElementById('priceRange').value);

  const filtered = cars.filter(car => {
    const matchesSearch = car.make.toLowerCase().includes(searchTerm) || car.model.toLowerCase().includes(searchTerm);
    const matchesBody = bodyFilter === 'All' || car.body === bodyFilter;
    const matchesFuel = fuelFilter === 'All' || car.fuel === fuelFilter;
    const matchesPrice = car.price <= maxPrice;
    return matchesSearch && matchesBody && matchesFuel && matchesPrice;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
        <i class="fa-solid fa-car-side" style="font-size: 3rem; color: #cbd5e1; margin-bottom: 12px;"></i>
        <h3>No Vehicles Found</h3>
        <p class="text-muted">Try adjusting your filters or price range to find available inventory.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(car => `
    <div class="car-card">
      <div class="car-img-wrapper">
        <img src="${car.image}" alt="${car.make} ${car.model}" loading="lazy">
        <span class="car-badge">${car.year}</span>
      </div>
      <div class="car-card-body">
        <h3 class="car-title">${car.make} ${car.model}</h3>
        <div class="car-price">$${car.price.toLocaleString()}</div>
        
        <div class="car-specs">
          <div class="car-spec-item"><i class="fa-solid fa-car"></i> ${car.body}</div>
          <div class="car-spec-item"><i class="fa-solid fa-charging-station"></i> ${car.fuel}</div>
          <div class="car-spec-item"><i class="fa-solid fa-gauge"></i> ${car.hp} HP</div>
        </div>

        <div class="car-card-actions">
          <button class="btn btn-secondary btn-sm w-100" onclick="openCarDetails('${car.id}')">
            <i class="fa-solid fa-circle-info"></i> Details
          </button>
          <button class="btn btn-primary btn-sm w-100" onclick="openBookingModal('${car.id}')">
            <i class="fa-solid fa-calendar-plus"></i> Test Drive
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Filter Event Listeners
document.getElementById('searchInput').addEventListener('input', renderInventory);
document.getElementById('bodyFilter').addEventListener('change', renderInventory);
document.getElementById('fuelFilter').addEventListener('change', renderInventory);
document.getElementById('priceRange').addEventListener('input', (e) => {
  document.getElementById('priceDisplay').innerText = `$${Number(e.target.value).toLocaleString()}`;
  renderInventory();
});

/* ==========================================
   CAR DETAIL MODAL
   ========================================== */
function openCarDetails(carId) {
  const car = cars.find(c => c.id === carId);
  if (!car) return;

  const content = document.getElementById('carDetailContent');
  content.innerHTML = `
    <div class="car-img-wrapper" style="height:260px; border-radius: var(--radius-md); overflow:hidden; margin-bottom:20px;">
      <img src="${car.image}" alt="${car.make} ${car.model}">
    </div>
    <h2>${car.make} ${car.model} (${car.year})</h2>
    <div class="car-price" style="margin-top: 6px;">$${car.price.toLocaleString()}</div>
    
    <div class="spec-list-grid">
      <div class="spec-list-item"><strong>Body Type</strong> ${car.body}</div>
      <div class="spec-list-item"><strong>Powertrain</strong> ${car.fuel}</div>
      <div class="spec-list-item"><strong>Horsepower</strong> ${car.hp} HP</div>
      <div class="spec-list-item"><strong>0-60 MPH</strong> ${car.acceleration || 'N/A'}</div>
    </div>

    <p style="margin-bottom:24px; color: var(--text-main);">${car.description || 'No extra description available.'}</p>

    <button class="btn btn-primary w-100" onclick="closeModal('carDetailModal'); openBookingModal('${car.id}')">
      <i class="fa-solid fa-calendar-plus"></i> Book Test Drive Now
    </button>
  `;

  document.getElementById('carDetailModal').classList.add('active');
}

/* ==========================================
   TEST DRIVE BOOKING WORKFLOW
   ========================================== */
function openBookingModal(carId) {
  const car = cars.find(c => c.id === carId);
  if (!car) return;

  document.getElementById('bookingCarId').value = car.id;
  document.getElementById('bookingCarTitle').innerText = `${car.year} ${car.make} ${car.model} ($${car.price.toLocaleString()})`;
  
  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('bookDate').setAttribute('min', today);

  document.getElementById('bookingModal').classList.add('active');
}

function toggleHomeAddress(type) {
  const group = document.getElementById('homeAddressGroup');
  if (type === 'Home Delivery') {
    group.classList.remove('hidden');
    document.getElementById('bookAddress').setAttribute('required', 'true');
  } else {
    group.classList.add('hidden');
    document.getElementById('bookAddress').removeAttribute('required');
  }
}

function handleBookingSubmit(e) {
  e.preventDefault();

  const carId = document.getElementById('bookingCarId').value;
  const car = cars.find(c => c.id === carId);

  const newBooking = {
    id: 'bk_' + Date.now(),
    carId: car.id,
    carName: `${car.make} ${car.model}`,
    carImage: car.image,
    customerName: document.getElementById('bookName').value,
    email: document.getElementById('bookEmail').value,
    phone: document.getElementById('bookPhone').value,
    date: document.getElementById('bookDate').value,
    time: document.getElementById('bookTime').value,
    locationType: document.getElementById('bookLocationType').value,
    address: document.getElementById('bookAddress').value || 'Showroom Flagship Center',
    notes: document.getElementById('bookNotes').value,
    status: 'Pending',
    createdAt: new Date().toLocaleDateString()
  };

  bookings.unshift(newBooking);
  saveData();

  closeModal('bookingModal');
  document.getElementById('bookingForm').reset();
  showToast('Test drive reservation submitted successfully!', 'success');
  
  // Navigate user to their bookings view
  navTo('bookings');
}

/* ==========================================
   USER BOOKINGS PAGE
   ========================================== */
function renderUserBookings() {
  const container = document.getElementById('userBookingsList');

  if (bookings.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 60px 20px; background: white; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <i class="fa-solid fa-calendar-xmark" style="font-size: 3rem; color: #cbd5e1; margin-bottom: 12px;"></i>
        <h3>No Active Test Drive Reservations</h3>
        <p class="text-muted">Browse our vehicle inventory and schedule your driving experience today.</p>
        <button class="btn btn-primary" style="margin-top: 16px;" onclick="navTo('home')">Browse Inventory</button>
      </div>
    `;
    return;
  }

  container.innerHTML = bookings.map(b => `
    <div class="booking-card">
      <div style="display: flex; gap: 16px; align-items: center;">
        <img src="${b.carImage}" alt="${b.carName}" style="width: 100px; height: 70px; object-fit: cover; border-radius: var(--radius-sm);">
        <div class="booking-info">
          <h4>${b.carName}</h4>
          <span class="status-badge status-${b.status.toLowerCase()}">${b.status}</span>
          <div class="booking-meta">
            <span><i class="fa-solid fa-calendar"></i> ${b.date} at ${b.time}</span>
            <span><i class="fa-solid fa-location-dot"></i> ${b.locationType} (${b.address})</span>
          </div>
        </div>
      </div>
      <div>
        ${b.status !== 'Cancelled' ? `
          <button class="btn btn-danger btn-sm" onclick="cancelBooking('${b.id}')">
            <i class="fa-solid fa-xmark"></i> Cancel
          </button>
        ` : `<span class="text-muted" style="font-size:0.85rem;">Cancelled</span>`}
      </div>
    </div>
  `).join('');
}

function cancelBooking(bookingId) {
  if (confirm('Are you sure you want to cancel this test drive request?')) {
    const booking = bookings.find(b => b.id === bookingId);
    if (booking) {
      booking.status = 'Cancelled';
      saveData();
      renderUserBookings();
      showToast('Reservation cancelled', 'danger');
    }
  }
}

/* ==========================================
   ADMIN DASHBOARD MANAGEMENT
   ========================================== */
function switchAdminTab(tabName) {
  document.querySelectorAll('.admin-tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.admin-tab-content').forEach(el => el.classList.remove('active'));

  document.getElementById(`tab-btn-${tabName}`).classList.add('active');
  document.getElementById(`admin-tab-${tabName}`).classList.add('active');
}

function renderAdminDashboard() {
  renderAdminBookingsTable();
  renderAdminInventoryGrid();
}

function renderAdminBookingsTable() {
  const container = document.getElementById('adminBookingsTableContainer');

  if (bookings.length === 0) {
    container.innerHTML = `<p class="text-muted" style="padding: 20px;">No customer bookings available.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="table-responsive">
      <table class="data-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Vehicle</th>
            <th>Date & Time</th>
            <th>Location</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${bookings.map(b => `
            <tr>
              <td>
                <strong>${b.customerName}</strong><br>
                <small class="text-muted">${b.phone} | ${b.email}</small>
              </td>
              <td>${b.carName}</td>
              <td>${b.date}<br><small class="text-muted">${b.time}</small></td>
              <td>${b.locationType}</td>
              <td><span class="status-badge status-${b.status.toLowerCase()}">${b.status}</span></td>
              <td>
                ${b.status === 'Pending' ? `
                  <button class="btn btn-primary btn-sm" onclick="updateBookingStatus('${b.id}', 'Confirmed')">Approve</button>
                  <button class="btn btn-danger btn-sm" onclick="updateBookingStatus('${b.id}', 'Cancelled')">Reject</button>
                ` : `
                  <button class="btn btn-secondary btn-sm" onclick="deleteBooking('${b.id}')"><i class="fa-solid fa-trash"></i></button>
                `}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function updateBookingStatus(id, newStatus) {
  const booking = bookings.find(b => b.id === id);
  if (booking) {
    booking.status = newStatus;
    saveData();
    renderAdminBookingsTable();
    showToast(`Booking ${newStatus.toLowerCase()} successfully`, 'info');
  }
}

function deleteBooking(id) {
  if (confirm('Delete this booking log permanently?')) {
    bookings = bookings.filter(b => b.id !== id);
    saveData();
    renderAdminBookingsTable();
    showToast('Booking log deleted', 'info');
  }
}

function renderAdminInventoryGrid() {
  const grid = document.getElementById('adminInventoryGrid');

  grid.innerHTML = cars.map(car => `
    <div class="car-card">
      <div class="car-img-wrapper">
        <img src="${car.image}" alt="${car.make} ${car.model}">
      </div>
      <div class="car-card-body">
        <h4 class="car-title">${car.make} ${car.model}</h4>
        <div class="car-price">$${car.price.toLocaleString()}</div>
        <div class="car-card-actions" style="margin-top: 12px;">
          <button class="btn btn-secondary btn-sm w-100" onclick="openEditCarModal('${car.id}')"><i class="fa-solid fa-pen"></i> Edit</button>
          <button class="btn btn-danger btn-sm w-100" onclick="deleteCar('${car.id}')"><i class="fa-solid fa-trash"></i> Delete</button>
        </div>
      </div>
    </div>
  `).join('');
}

/* Add / Edit Vehicle Modal */
function openAddCarModal() {
  document.getElementById('carForm').reset();
  document.getElementById('editCarId').value = '';
  document.getElementById('carModalTitle').innerText = 'Add New Vehicle';
  document.getElementById('addCarModal').classList.add('active');
}

function openEditCarModal(carId) {
  const car = cars.find(c => c.id === carId);
  if (!car) return;

  document.getElementById('editCarId').value = car.id;
  document.getElementById('carMake').value = car.make;
  document.getElementById('carModel').value = car.model;
  document.getElementById('carYear').value = car.year;
  document.getElementById('carPrice').value = car.price;
  document.getElementById('carBody').value = car.body;
  document.getElementById('carFuel').value = car.fuel;
  document.getElementById('carHp').value = car.hp || '';
  document.getElementById('carAccel').value = car.acceleration || '';
  document.getElementById('carImage').value = car.image;
  document.getElementById('carDesc').value = car.description || '';

  document.getElementById('carModalTitle').innerText = 'Edit Vehicle Details';
  document.getElementById('addCarModal').classList.add('active');
}

function handleCarSubmit(e) {
  e.preventDefault();

  const editId = document.getElementById('editCarId').value;
  const carData = {
    id: editId || 'car_' + Date.now(),
    make: document.getElementById('carMake').value,
    model: document.getElementById('carModel').value,
    year: Number(document.getElementById('carYear').value),
    price: Number(document.getElementById('carPrice').value),
    body: document.getElementById('carBody').value,
    fuel: document.getElementById('carFuel').value,
    hp: Number(document.getElementById('carHp').value) || 0,
    acceleration: document.getElementById('carAccel').value || 'N/A',
    image: document.getElementById('carImage').value,
    description: document.getElementById('carDesc').value
  };

  if (editId) {
    const index = cars.findIndex(c => c.id === editId);
    if (index !== -1) cars[index] = carData;
  } else {
    cars.unshift(carData);
  }

  saveData();
  renderInventory();
  renderAdminInventoryGrid();
  closeModal('addCarModal');
  showToast('Vehicle saved to inventory!', 'success');
}

function deleteCar(carId) {
  if (confirm('Are you sure you want to remove this car from inventory?')) {
    cars = cars.filter(c => c.id !== carId);
    saveData();
    renderInventory();
    renderAdminInventoryGrid();
    showToast('Vehicle removed from catalog', 'danger');
  }
}

/* ==========================================
   INITIALIZATION
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
  renderInventory();
});
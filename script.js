document.addEventListener("DOMContentLoaded", () => {
  const busList = document.getElementById("bus-list");
  const searchForm = document.getElementById("bus-search-form");

  const buses = [
    { id: 1, name: "Punjab Roadways", number: "PB10-1234", from: "Chandigarh", to: "Amritsar", dep: "10:00 AM", arr: "2:30 PM", fare: 300 },
    { id: 2, name: "PEPSU", number: "PB11-5678", from: "Chandigarh", to: "Ludhiana", dep: "01:00 PM", arr: "3:30 PM", fare: 350 },
    { id: 3, name: "CTU", number: "CH01-9999", from: "Chandigarh", to: "Mohali", dep: "09:00 AM", arr: "09:45 AM", fare: 100 },
    { id: 4, name: "Punjab Roadways", number: "PB12-4567", from: "Chandigarh", to: "Jhanjeri", dep: "08:30 AM", arr: "09:20 AM", fare: 80 }
  ];

  const myTickets = [];
  let currentBus = null;
  let selectedSeats = [];

  // Render buses
  function renderBuses(list) {
    busList.innerHTML = "";
    if (list.length === 0) {
      busList.innerHTML = `<p class="no-results">❌ No buses available.</p>`;
      return;
    }
    list.forEach(bus => {
      const card = document.createElement("div");
      card.classList.add("bus-card");
      card.innerHTML = `
        <div class="bus-info">
          <div class="route">${bus.from} ➝ ${bus.to}</div>
          <div class="meta">Bus No: ${bus.number}</div>
          <div class="meta">Departure: ${bus.dep} | Arrival: ${bus.arr}</div>
          <div class="price">₹${bus.fare}</div>
        </div>
        <div class="bus-actions">
          <button class="book-btn view-seats" data-id="${bus.id}">View Seats</button>
        </div>
      `;
      busList.appendChild(card);
    });
    attachSeatListeners();
  }
  renderBuses(buses);

  // Search form
  searchForm.addEventListener("submit", e => {
    e.preventDefault();
    const origin = document.getElementById("origin").value.trim().toLowerCase();
    const dest = document.getElementById("destination").value.trim().toLowerCase();

    const filtered = buses.filter(b =>
      (b.from.toLowerCase() === origin && b.to.toLowerCase() === dest) ||
      (b.from.toLowerCase() === dest && b.to.toLowerCase() === origin)
    );
    renderBuses(filtered);
  });

  // Seat popup
  const seatPopup = createPopup();
  document.body.appendChild(seatPopup);
  const seatsContainer = seatPopup.querySelector(".seats");

  // Payment popup
  const paymentPopup = createPopup("<h2>Payment</h2><p>Confirm payment</p><button id='confirm-payment'>Pay</button>");
  document.body.appendChild(paymentPopup);

  // Snackbar
  const snackbar = document.createElement("div");
  snackbar.className = "snackbar";
  snackbar.textContent = "🎟 Ticket Booked! Click to View Ticket";
  document.body.appendChild(snackbar);

  // Ticket modal
  const ticketModal = createPopup("<h2>🎟 My Tickets</h2><div id='tickets-list'></div>");
  document.body.appendChild(ticketModal);

  function createPopup(content = "<h2>Select Your Seat</h2><div class='seats'></div><button id='proceed-payment'>Proceed</button>") {
    const popup = document.createElement("div");
    popup.className = "popup";
    popup.innerHTML = `<div class="popup-content"><span class="close">&times;</span>${content}</div>`;
    return popup;
  }

  // Seat listeners
  function attachSeatListeners() {
    document.querySelectorAll(".view-seats").forEach(btn => {
      btn.addEventListener("click", () => {
        const busId = btn.getAttribute("data-id");
        currentBus = buses.find(b => b.id == busId);
        seatsContainer.innerHTML = "";
        for (let i = 1; i <= 20; i++) {
          const seat = document.createElement("div");
          seat.className = "seat";
          seat.textContent = i;
          if (Math.random() < 0.3) seat.classList.add("booked");
          else seat.addEventListener("click", () => seat.classList.toggle("selected"));
          seatsContainer.appendChild(seat);
        }
        seatPopup.style.display = "flex";
      });
    });
  }

  // Close popups
  document.addEventListener("click", e => {
    if (e.target.classList.contains("close")) e.target.closest(".popup").style.display = "none";
  });

  // Proceed to payment
  document.addEventListener("click", e => {
    if (e.target.id === "proceed-payment") {
      selectedSeats = [...document.querySelectorAll(".seat.selected")].map(s => s.textContent);
      if (selectedSeats.length === 0) return alert("Select at least 1 seat");
      seatPopup.style.display = "none";
      paymentPopup.style.display = "flex";
    }
  });

  // Confirm payment
  document.addEventListener("click", e => {
    if (e.target.id === "confirm-payment") {
      paymentPopup.style.display = "none";
      myTickets.push({
        bus: currentBus,
        seats: selectedSeats,
        date: document.getElementById("date").value || "N/A"
      });
      snackbar.style.display = "block";
      updateTicketMenu();
      alert("🎉 Ticket Booked Successfully!");
    }
  });

  // Snackbar click
  snackbar.addEventListener("click", () => showTickets());

  // Update header menu
  function updateTicketMenu() {
    let menu = document.getElementById("ticket-menu");
    if (!menu) {
      menu = document.createElement("li");
      menu.id = "ticket-menu";
      document.querySelector("header ul").appendChild(menu);
      menu.addEventListener("click", e => {
        e.preventDefault();
        showTickets();
      });
    }
    menu.innerHTML = `<a href="#">My Tickets (${myTickets.length})</a>`;
  }

  // Show tickets
  function showTickets() {
    const list = document.getElementById("tickets-list");
    list.innerHTML = "";
    if (myTickets.length === 0) list.innerHTML = "<p>No tickets booked yet.</p>";
    else myTickets.forEach((t, i) => {
      list.innerHTML += `
        <div class="ticket-card">
          <h3>Ticket ${i+1}</h3>
          <p><strong>Operator:</strong> ${t.bus.name}</p>
          <p><strong>Bus No:</strong> ${t.bus.number}</p>
          <p><strong>From:</strong> ${t.bus.from}</p>
          <p><strong>To:</strong> ${t.bus.to}</p>
          <p><strong>Date:</strong> ${t.date}</p>
          <p><strong>Seats:</strong> ${t.seats.join(", ")}</p>
          <p><strong>Fare:</strong> ₹${t.bus.fare * t.seats.length}</p>
          <div class="barcode-lines"></div>
          <button class="book-btn download-ticket">⬇ Download Ticket</button>
        </div>`;
    });
    ticketModal.style.display = "flex";
  }

  // Download ticket
  document.addEventListener("click", e => {
    if (e.target.classList.contains("download-ticket")) {
      const ticket = e.target.closest(".ticket-card");
      html2canvas(ticket).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF("p", "mm", "a4");
        pdf.addImage(imgData, "PNG", 20, 20, 170, 0);
        pdf.save("Bus_Ticket.pdf");
      });
    }
  });
});

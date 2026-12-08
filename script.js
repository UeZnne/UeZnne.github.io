const items = [
  { id: 0, name: "Laptop MSI Thin 15", owner: "Nama Pemilik", price: 150000, emoji: "💻", category: "Elektronik", status: "Ready" },
  { id: 1, name: "Jas Lab", owner: "Nama Pemilik", price: 10000, emoji: "🥼", category: "Pakaian", status: "Ready" },
  { id: 2, name: "Canon T7", owner: "Nama Pemilik", price: 100000, emoji: "📷", category: "Elektronik", status: "Ready" },
  { id: 3, name: "Kalkulator", owner: "Nama Pemilik", price: 5000, emoji: "🧮", category: "Elektronik", status: "Ready" },
  { id: 4, name: "Proyektor", owner: "Nama Pemilik", price: 75000, emoji: "📽️", category: "Elektronik", status: "Ready" },
  { id: 5, name: "Headphone", owner: "Nama Pemilik", price: 20000, emoji: "🎧", category: "Elektronik", status: "Ready" },
  { id: 6, name: "Tripod", owner: "Nama Pemilik", price: 25000, emoji: "🎥", category: "Elektronik", status: "Ready" },
  { id: 7, name: "Tablet", owner: "Nama Pemilik", price: 60000, emoji: "📱", category: "Elektronik", status: "Ready" }
];

let history = [
  { itemId: 0, date: "24 / 09 / 2026" },
  { itemId: 2, date: "24 / 09 / 2026" },
  { itemId: 3, date: "17 / 08 / 2026" }
];

let activeRentals = [{ itemId: 0, date: "24 / 09 / 2026" }];
let chat = [{ fromBot: true, text: "Halo, Messi! Ada yang bisa kami bantu hari ini? 😊" }];
const favorites = new Set();

let query = "";
let currentPage = "home";

const select = (selector) => document.querySelector(selector);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatPrice(price) {
  return `Rp. ${price.toLocaleString("id-ID")}`;
}

function showToast(message) {
  const toast = select("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

function getFilteredItems() {
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  return items.filter((item) =>
    item.name.toLocaleLowerCase("id-ID").includes(normalizedQuery)
  );
}

function renderCard(item) {
  return `
    <article class="card" data-detail="${item.id}">
      <div class="image">
        <span class="tag">${escapeHtml(item.status)}</span>
        ${item.emoji}
      </div>
      <b>${escapeHtml(item.name)}</b>
      <small>${escapeHtml(item.owner)}</small>
      <small>${formatPrice(item.price)}</small>
      <button class="btn" type="button" data-rent="${item.id}" aria-label="Sewa ${escapeHtml(item.name)}">
        SEWA
      </button>
    </article>
  `;
}

function renderMoreItems() {
  return `
    <h2>Cari Barang Lainnya</h2>
    <div class="grid">${items.slice(0, 3).map(renderCard).join("")}</div>
  `;
}

function renderRentalRows(rentals) {
  if (!rentals.length) {
    return "<p>Belum ada data sewa.</p>";
  }

  return `
    <div class="list">
      ${rentals.map((rental) => {
        const item = items[rental.itemId];
        return `
          <div class="list-row">
            <div class="list-image">${item.emoji}</div>
            <div class="list-info">
              <span class="date" style="float: right">${escapeHtml(rental.date)}</span>
              <b>${escapeHtml(item.name)}</b>
              <div class="date">${escapeHtml(item.owner)}</div>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.</p>
              <div>${formatPrice(item.price)}</div>
            </div>
            <button class="btn inline" type="button" data-rent="${item.id}">SEWA</button>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

const pages = {
  home() {
    const filteredItems = getFilteredItems();
    const bandItems = items.slice(2).map((item) => `
      <button class="band-item" type="button" data-detail="${item.id}">
        <span>${item.emoji}</span>
        ${escapeHtml(item.name)}
      </button>
    `).join("");

    return `
      <div class="grid">${filteredItems.slice(0, 4).map(renderCard).join("")}</div>
      <h2></h2>
      <section class="band">
        <h3>Sewa Lagi</h3>
        <div class="band-row">${bandItems}</div>
      </section>
      ${renderMoreItems()}
    `;
  },

  katalog() {
    const filteredItems = getFilteredItems();
    return `
      <h2 style="margin-top: 0">&rsaquo; Elektronik</h2>
      <div class="grid">
        ${filteredItems.length
          ? filteredItems.map(renderCard).join("")
          : "<p>Barang tidak ditemukan.</p>"
        }
      </div>
    `;
  },

  riwayat() {
    return renderRentalRows(history);
  },

  sewa() {
    const total = activeRentals.reduce(
      (sum, rental) => sum + items[rental.itemId].price,
      0
    );

    return `
      <div class="summary">
        <div class="box green">
          <small>Income</small>
          <b>${formatPrice(total)}</b>
        </div>
        <div class="box yellow">
          <small>Deposit</small>
          <b>${formatPrice(Math.round(total * 0.2))}</b>
        </div>
        <div class="side">
          <button class="btn" type="button" data-action="tambah">Tambah</button>
          <button class="btn red" type="button" data-action="hapus">Hapus</button>
        </div>
      </div>
      ${activeRentals.length
        ? renderRentalRows(activeRentals)
        : "<p>Belum ada sewa aktif.</p>"
      }
    `;
  },

  bantuan() {
    return `
      <div class="chat" id="chat">
        ${chat.map((message) => `
          <div class="message ${message.fromBot ? "bot" : "me"}">
            ${escapeHtml(message.text)}
          </div>
        `).join("")}
      </div>
      <div class="send">
        <input id="msg" type="text" placeholder="Ketik Sesuatu..." aria-label="Pesan bantuan" />
        <button class="btn inline" type="button" data-action="kirim">Kirim</button>
      </div>
    `;
  },

  detail() {
    const detailId = Number(location.hash.split("-")[1] || 0);
    const item = items.find((candidate) => candidate.id === detailId) || items[0];
    const isFavorite = favorites.has(item.id);

    return `
      <div class="detail">
        <div class="gallery">
          <div class="thumbnails">
            <span>${item.emoji}</span>
            <span>${item.emoji}</span>
            <span>${item.emoji}</span>
          </div>
          <div class="big">${item.emoji}</div>
        </div>
        <div class="detail-info">
          <span class="pill">${escapeHtml(item.status)}</span>
          <h3>${escapeHtml(item.name)}</h3>
          <div>Intel Core i7, RTX 4050, Ram 16 GB</div>
          <div class="price">${formatPrice(item.price)}</div>
          <p class="description">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.</p>
          <div class="detail-actions">
            <button class="btn" type="button" data-rent="${item.id}" style="margin: 0">Sewa</button>
            <button class="heart${isFavorite ? " on" : ""}" type="button" data-favorite="${item.id}" aria-label="Favorit">
              ${isFavorite ? "♥" : "♡"}
            </button>
          </div>
        </div>
      </div>
      <h2>Deskripsi</h2>
      <p class="description">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
      ${renderMoreItems()}
    `;
  }
};

const tabs = [
  ["home", "Home"],
  ["katalog", "Katalog"],
  ["riwayat", "Riwayat"],
  ["sewa", "Sewa"],
  ["bantuan", "Bantuan"]
];

function getCurrentPage() {
  const hash = location.hash.slice(1) || "home";
  if (hash.startsWith("detail")) {
    return "detail";
  }
  return pages[hash] ? hash : "home";
}

function render() {
  currentPage = getCurrentPage();

  select("#nav").innerHTML = tabs.map(([page, label]) => `
    <a href="#${page}" class="${page === currentPage ? "on" : ""}">${label}</a>
  `).join("") + `
    <input id="q" type="search" placeholder="Cari Barang..." value="${escapeHtml(query)}" aria-label="Cari barang" />
  `;

  select("#app").innerHTML = pages[currentPage]();
  window.scrollTo(0, 0);
}

function getToday() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day} / ${month} / ${date.getFullYear()}`;
}

function rentItem(itemId) {
  const item = items[itemId];
  if (!item) {
    return;
  }

  const rental = { itemId, date: getToday() };
  activeRentals.push(rental);
  history.unshift(rental);
  showToast(`${item.name} berhasil disewa ✓`);
}

function sendMessage() {
  const input = select("#msg");
  const text = input?.value.trim();
  if (!text) {
    return;
  }

  chat.push({ fromBot: false, text });
  chat.push({
    fromBot: true,
    text: "Terima kasih! Tim kami akan segera membalas pesanmu."
  });
  render();

  const chatElement = select("#chat");
  if (chatElement) {
    chatElement.scrollTop = chatElement.scrollHeight;
  }
  select("#msg")?.focus();
}

document.addEventListener("input", (event) => {
  if (event.target.id === "q") {
    query = event.target.value;
    if (currentPage === "home" || currentPage === "katalog") {
      select("#app").innerHTML = pages[currentPage]();
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (event.target.id === "msg" && event.key === "Enter") {
    sendMessage();
  }
});

document.addEventListener("click", (event) => {
  const rentButton = event.target.closest("[data-rent]");
  if (rentButton) {
    rentItem(Number(rentButton.dataset.rent));
    event.stopPropagation();
    return;
  }

  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    const itemId = Number(favoriteButton.dataset.favorite);
    if (favorites.has(itemId)) {
      favorites.delete(itemId);
    } else {
      favorites.add(itemId);
    }
    render();
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (actionButton) {
    const action = actionButton.dataset.action;
    if (action === "kirim") {
      sendMessage();
    } else if (action === "hapus") {
      activeRentals.pop();
      render();
    } else if (action === "tambah") {
      location.hash = "katalog";
    }
    return;
  }

  const detailButton = event.target.closest("[data-detail]");
  if (detailButton) {
    location.hash = `detail-${detailButton.dataset.detail}`;
  }
});

window.addEventListener("hashchange", render);
render();

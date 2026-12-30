(function () {
  const D = window.BMW_DATA;
  const fmt = (n) => "LKR " + Number(n).toLocaleString("en-LK");
  let state = { view: "home", category: "", q: "", openOnly: false, topOnly: false, budgetOnly: false, showMap: true, activeShopId: D.shops[0].id, booking: null };

  const $ = (id) => document.getElementById(id);
  const waLink = (text) => `https://wa.me/${D.waNumber}?text=${encodeURIComponent(text)}`;

  function navigate(view) {
    state.view = view;
    document.querySelectorAll(".view").forEach((el) => el.classList.toggle("active", el.id === "view-" + view));
    document.querySelectorAll(".nav-links button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    updateHeader();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "explore") renderExplore();
  }
  window.navigate = navigate;

  function updateHeader() {
    const solid = state.view !== "home" || window.scrollY > 24;
    $("site-header").classList.toggle("solid", solid);
  }
  window.addEventListener("scroll", () => {
    updateHeader();
    const h = document.documentElement;
    const pct = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100;
    $("scroll-bar").style.width = pct + "%";
  });

  function renderCard(s) {
    return `
      <div class="shop-card" data-id="${s.id}" onclick="openShop('${s.id}')" onmouseenter="selectMapShop('${s.id}')">
        <div class="media">
          <img src="${s.cover}" alt="${s.name}" loading="lazy" />
          ${s.featured ? '<span class="pill-badge pill-featured">Top pick</span>' : `<span class="pill-badge pill-open">Open</span>`}
          <span class="pill-dist">📍 ${s.dist} km</span>
        </div>
        <div class="meta">
          <div>
            <h3>${s.name}</h3>
            <p>${s.city} · ${s.address}</p>
          </div>
          <div class="rating">★ ${s.rating.toFixed(1)} <span style="color:#94a3b8;font-weight:400">(${s.reviews})</span></div>
        </div>
        <p class="price">From <strong>${fmt(s.startingPrice)}</strong> · ${s.services.length} services</p>
      </div>`;
  }

  function renderHome() {
    $("home-cats").innerHTML = D.categories.slice(0, 8).map((c) => `
      <div class="cat-card" onclick="goCategory('${c.slug}')">
        <img src="${c.image}" alt="${c.name}" loading="lazy" />
        <div class="info"><h3>${c.name}</h3><p>${c.count} providers</p></div>
      </div>`).join("");
    $("home-featured").innerHTML = D.shops.filter((s) => s.featured).slice(0, 6).map(renderCard).join("");
    $("services-grid").innerHTML = D.categories.map((c) => `
      <div class="cat-card" onclick="goCategory('${c.slug}')">
        <img src="${c.image}" alt="${c.name}" loading="lazy" />
        <div class="info"><h3>${c.name}</h3><p>${c.count} providers</p></div>
      </div>`).join("");
    const sel = $("hero-cat");
    sel.innerHTML = '<option value="">Any wash service</option>' + D.categories.map((c) => `<option value="${c.slug}">${c.name}</option>`).join("");
  }

  window.heroSearch = (e) => {
    e.preventDefault();
    state.q = $("hero-loc").value.trim();
    state.category = $("hero-cat").value;
    $("explore-q").value = state.q;
    navigate("explore");
  };

  window.goCategory = (slug) => {
    state.category = slug;
    navigate("explore");
  };

  function getFiltered() {
    const q = state.q.toLowerCase();
    return D.shops.filter((s) => {
      if (q && !(s.name + " " + s.city + " " + s.address).toLowerCase().includes(q)) return false;
      if (state.category && !s.categories.includes(state.category)) return false;
      if (state.topOnly && s.rating < 4.7) return false;
      if (state.budgetOnly && s.startingPrice > 3000) return false;
      return true;
    });
  }

  function renderExplore() {
    const pills = [
      { label: "All services", active: state.category === "", fn: "setCat('')" },
      ...D.categories.map((c) => ({ label: c.name, active: state.category === c.slug, fn: `setCat('${c.slug}')` }))
    ];
    $("pill-bar").innerHTML =
      pills.map((p) => `<button class="chip ${p.active ? "active" : ""}" onclick="${p.fn}">${p.label}</button>`).join("") +
      `<span style="width:1px;height:20px;background:#e2e8f0;flex-shrink:0;margin:0 4px"></span>` +
      `<button class="chip ${state.topOnly ? "active" : ""}" onclick="toggleTop()">4.7+ ★</button>` +
      `<button class="chip ${state.budgetOnly ? "active" : ""}" onclick="toggleBudget()">Under LKR 3,000</button>`;

    const list = getFiltered();
    $("explore-count").textContent = `${list.length} verified ${list.length === 1 ? "studio" : "studios"} ready for booking`;
    const split = $("explore-split");
    split.classList.toggle("with-map", state.showMap);
    $("explore-list").innerHTML = list.length ? list.map(renderCard).join("") : `<div class="box" style="grid-column:1/-1;text-align:center"><p>No matching studios. Try clearing filters.</p></div>`;
    $("toggle-map-btn").textContent = state.showMap ? "⊞ Full grid" : "🗺 Show map";
    if (list.length) {
      if (!list.some((s) => s.id === state.activeShopId)) state.activeShopId = list[0].id;
      updateMap();
    }
  }

  window.setCat = (slug) => { state.category = slug; renderExplore(); };
  window.toggleTop = () => { state.topOnly = !state.topOnly; renderExplore(); };
  window.toggleBudget = () => { state.budgetOnly = !state.budgetOnly; renderExplore(); };
  window.toggleMap = () => { state.showMap = !state.showMap; renderExplore(); };
  window.onExploreSearch = (val) => { state.q = val; renderExplore(); };
  window.selectMapShop = (id) => { state.activeShopId = id; updateMap(); };

  function updateMap() {
    const s = D.shops.find((x) => x.id === state.activeShopId) || D.shops[0];
    $("map-iframe").src = `https://www.google.com/maps?q=${s.lat},${s.lng}&z=14&output=embed`;
    $("map-float-card").innerHTML = `
      <img src="${s.cover}" alt="${s.name}" />
      <div style="min-width:0;flex:1">
        <div style="display:flex;justify-content:space-between;gap:8px"><strong style="font-size:14px">${s.name}</strong><span style="font-size:12px;font-weight:700">★ ${s.rating.toFixed(1)}</span></div>
        <p style="font-size:12px;color:#64748b;margin:2px 0 8px">${s.address}</p>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <a href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}" target="_blank" rel="noreferrer" style="font-size:12px;font-weight:600;color:#475569">Directions</a>
          <button class="btn btn-primary btn-sm" onclick="openShop('${s.id}')">Book now</button>
        </div>
      </div>`;
  }

  window.openShop = (id) => {
    const s = D.shops.find((x) => x.id === id);
    if (!s) return;
    state.booking = { shop: s, service: s.services[0], time: "10:00" };
    $("shop-modal-body").innerHTML = `
      <img src="${s.cover}" alt="${s.name}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:16px;margin-bottom:16px" />
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
        <div>
          <h2 style="font-size:22px">${s.name}</h2>
          <p style="font-size:13px;color:#64748b;margin-top:4px">📍 ${s.address} · ★ ${s.rating.toFixed(1)} (${s.reviews} reviews)</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:14px;color:#475569;line-height:1.6;margin:14px 0">${s.desc}</p>
      <h3 style="font-size:15px;margin:16px 0 8px">Select a service</h3>
      <div>${s.services.map((sv, i) => `
        <div class="service-row">
          <div><strong style="font-size:14px">${sv.name}</strong><p style="font-size:12px;color:#64748b">Est. ${sv.dur} min</p></div>
          <div style="display:flex;align-items:center;gap:10px">
            <strong style="font-size:14px">${fmt(sv.price)}</strong>
            <button class="btn btn-accent btn-sm" onclick="bookService(${i})">Book</button>
          </div>
        </div>`).join("")}
      </div>`;
    $("shop-modal").classList.add("open");
  };

  window.bookService = (idx) => {
    const { shop } = state.booking;
    const sv = shop.services[idx];
    const times = ["08:30","09:30","10:30","11:30","13:30","14:30","15:30","16:30"];
    state.booking.service = sv;
    state.booking.time = times[2];
    $("shop-modal-body").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h2 style="font-size:20px">Reserve ${sv.name}</h2>
        <button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button>
      </div>
      <p style="font-size:13px;color:#64748b;margin-bottom:14px">${shop.name} · <strong>${fmt(sv.price)}</strong> · ${sv.dur} min</p>
      <div style="display:grid;gap:12px">
        <div><label style="font-size:12px;font-weight:600">Date</label><input id="bk-date" type="date" class="input" value="${new Date(Date.now()+864e5).toISOString().slice(0,10)}" /></div>
        <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:6px">Time slot</label>
          <div class="slot-grid">${times.map((t) => `<button type="button" class="slot-btn ${t===state.booking.time?'active':''}" onclick="pickSlot(this,'${t}')">${t}</button>`).join("")}</div>
        </div>
        <div><label style="font-size:12px;font-weight:600">Vehicle (e.g. Honda Vezel · WP CAB-4512)</label><input id="bk-veh" class="input" placeholder="Toyota Aqua · WP CA-1234" /></div>
        <div><label style="font-size:12px;font-weight:600">Your name & phone</label><input id="bk-name" class="input" placeholder="Amaya · 077 123 4567" /></div>
        <button class="btn btn-emerald" style="width:100%;padding:13px" onclick="confirmWaBooking()">Confirm via WhatsApp (${D.phoneDisplay})</button>
      </div>`;
  };

  window.pickSlot = (btn, t) => {
    state.booking.time = t;
    btn.parentElement.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  };

  window.confirmWaBooking = () => {
    const { shop, service, time } = state.booking;
    const date = $("bk-date").value;
    const veh = $("bk-veh").value || "Not specified";
    const name = $("bk-name").value || "Customer";
    const msg = `Hi BookMyWash! I want to book:\nShop: ${shop.name}\nService: ${service.name} (${fmt(service.price)})\nDate: ${date} at ${time}\nVehicle: ${veh}\nCustomer: ${name}`;
    window.open(waLink(msg), "_blank");
    closeModal();
  };

  window.closeModal = () => $("shop-modal").classList.remove("open");

  window.sendPartnerWa = (e) => {
    e.preventDefault();
    const msg = `Hi BookMyWash! I want to register my car wash shop.\nOwner: ${$("p-name").value}\nPhone: ${$("p-phone").value}\nShop: ${$("p-shop").value}\nCity: ${$("p-city").value}\nNotes: ${$("p-notes").value}`;
    window.open(waLink(msg), "_blank");
  };

  const I18N = {
    en: { badge: "✦ Sri Lanka's #1 vehicle washing & detailing marketplace", h1: "Find. Book.", h1a: "Shine.", sub: "Discover and book the best car washes near you. Compare real shop photos, transparent LKR prices and live availability across Sri Lanka.", loc: "Location", svc: "Service", date: "Date", search: "Search", reg: "Register", ph: "City or shop name", myLoc: "My location" },
    si: { badge: "✦ ශ්‍රී ලංකාවේ අංක 1 වාහන සේදුම් වෙළඳපොළ", h1: "සොයන්න. වෙන්කරන්න.", h1a: "දිදුලන්න.", sub: "ඔබ අසල හොඳම කාර් වොෂ් සොයා වෙන්කරවා ගන්න. සැබෑ ඡායාරූප සහ LKR මිල ගණන් සසඳන්න.", loc: "ස්ථානය", svc: "සේවාව", date: "දිනය", search: "සොයන්න", reg: "ලියාපදිංචි", ph: "නගරය හෝ සාප්පු නම", myLoc: "මගේ ස්ථානය" },
    ta: { badge: "✦ இலங்கையின் #1 வாகனக் கழுவும் சந்தை", h1: "கண்டறியுங்கள். முன்பதிவு.", h1a: "பளபளப்பு.", sub: "உங்களுக்கு அருகிலுள்ள சிறந்த கார் வாஷ் கடைகளைக் கண்டறிந்து முன்பதிவு செய்யுங்கள்.", loc: "இடம்", svc: "சேவை", date: "தேதி", search: "தேடு", reg: "பதிவு", ph: "நகரம் அல்லது கடைப் பெயர்", myLoc: "எனது இடம்" }
  };
  let curLang = localStorage.getItem("bmw_lang") || "en";
  let userCoords = null;

  function calcKm(a, b, c, d) {
    const R = 6371, dLat = (c - a) * Math.PI / 180, dLng = (d - b) * Math.PI / 180;
    const x = Math.sin(dLat/2)**2 + Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(dLng/2)**2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)) * 10) / 10;
  }

  window.setLang = (l) => {
    curLang = I18N[l] ? l : "en";
    localStorage.setItem("bmw_lang", curLang);
    const t = I18N[curLang];
    if ($("lang-select")) $("lang-select").value = curLang;
    $("t-badge").textContent = t.badge;
    $("t-h1").textContent = t.h1;
    $("t-h1a").textContent = t.h1a;
    $("t-sub").textContent = t.sub;
    $("t-loc").textContent = t.loc;
    $("t-svc").textContent = t.svc;
    $("t-date").textContent = t.date;
    $("t-search").textContent = t.search;
    $("t-register").textContent = t.reg;
    $("hero-loc").placeholder = t.ph;
  };

  window.toggleDark = () => {
    const on = document.documentElement.classList.toggle("dark");
    localStorage.setItem("bmw_dark", on ? "1" : "0");
    $("dark-btn").textContent = on ? "☀️" : "🌙";
  };

  window.useMyLocation = () => {
    const btn = $("my-loc-btn");
    btn.textContent = "…";
    const apply = (lat, lng) => {
      userCoords = { lat, lng };
      D.shops.forEach((s) => { s.dist = calcKm(lat, lng, s.lat, s.lng); });
      D.shops.sort((a, b) => a.dist - b.dist);
      $("hero-loc").value = I18N[curLang].myLoc;
      btn.textContent = "✓ GPS";
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => apply(p.coords.latitude, p.coords.longitude),
        () => apply(6.9271, 79.8612),
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else apply(6.9271, 79.8612);
  };

  renderHome();
  updateHeader();
  if (localStorage.getItem("bmw_dark") === "1") {
    document.documentElement.classList.add("dark");
    $("dark-btn").textContent = "☀️";
  }
  window.setLang(curLang);
})();

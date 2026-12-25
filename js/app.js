function onEl(id, evt, fn) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(evt, fn);
}

const PAGE_FILES = {
  home: "index.html",
  listings: "listings.html",
  property: "property.html",
  neighborhoods: "neighborhoods.html",
  calculator: "calculator.html",
  agents: "agents.html",
  sell: "sell.html",
  insights: "insights.html",
  contact: "contact.html"
};
const CURRENT_PAGE = document.body.dataset.page || "home";

// ==================== APP STATE ====================
    const state = {
      route: "home",
      propertyId: "p1",
      heroMode: "all",
      filters: { search: "", mode: "all", type: "all", neighborhood: "all", maxPrice: 12000000, minBeds: 0, amenities: [], sort: "featured" },
      viewMode: "grid",
      favorites: [],
      compare: [],
      activeNeighborhood: 0,
      agentSpec: "all",
      insightCat: "all"
    };

    try {
      const savedFavs = JSON.parse(localStorage.getItem("aurelia_favs") || "[]");
      if (Array.isArray(savedFavs)) state.favorites = savedFavs;
    } catch (e) {}

    let nbChartInstance = null;
    let mortgageChartInstance = null;

    // ==================== HELPERS ====================
    const fmtCurrency = (n) => "$" + Math.round(n).toLocaleString("en-US");
    const fmtPrice = (p) => p.mode === "rent" || (p.mode === "commercial" && p.price < 100000) ? fmtCurrency(p.price) + "/mo" : fmtCurrency(p.price);

    function showToast(msg) {
      const t = document.getElementById("toast");
      t.textContent = msg;
      t.classList.remove("hidden");
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => t.classList.add("hidden"), 3200);
    }

    function saveFavorites() {
      try { localStorage.setItem("aurelia_favs", JSON.stringify(state.favorites)); } catch (e) {}
      updateFavBadge();
    }

    function updateFavBadge() {
      const b = document.getElementById("favCountBadge");
      b.textContent = state.favorites.length;
      b.classList.toggle("hidden", state.favorites.length === 0);
    }

    function toggleFavorite(id) {
      const idx = state.favorites.indexOf(id);
      if (idx >= 0) {
        state.favorites.splice(idx, 1);
        showToast("Removed from Saved Properties.");
      } else {
        state.favorites.push(id);
        showToast("Saved to your Favorites list.");
      }
      saveFavorites();
      rerenderActiveViews();
    }

    function toggleCompare(id) {
      const idx = state.compare.indexOf(id);
      if (idx >= 0) {
        state.compare.splice(idx, 1);
      } else {
        if (state.compare.length >= 3) {
          showToast("You can compare up to 3 properties at once.");
          return;
        }
        state.compare.push(id);
      }
      updateCompareBar();
      rerenderActiveViews();
    }

    function updateCompareBar() {
      const bar = document.getElementById("compareBar");
      document.getElementById("compareCount").textContent = state.compare.length;
      bar.classList.toggle("hidden", state.compare.length === 0);
    }

    // ==================== ROUTING ====================
    function navigate(route, param) {
      if (route !== CURRENT_PAGE && PAGE_FILES[route]) {
        const qs = route === "property" && param ? "?id=" + encodeURIComponent(param) : "";
        try { sessionStorage.setItem("aurelia_filters", JSON.stringify(state.filters)); } catch (e) {}
        window.location.href = PAGE_FILES[route] + qs;
        return;
      }
      state.route = route;
      if (route === "property" && param) state.propertyId = param;
      document.querySelectorAll(".page-section").forEach(sec => sec.classList.remove("active"));
      const target = document.getElementById("page-" + route);
      if (target) target.classList.add("active");

      document.querySelectorAll(".nav-link").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.route === route);
      });
      document.getElementById("mobileNav").classList.add("hidden");

      if (route === "listings") renderListings();
      if (route === "property") renderPropertyDetail(state.propertyId);
      if (route === "neighborhoods") renderNeighborhood(state.activeNeighborhood);
      if (route === "calculator") { updateMortgageCalc(); updateRoiCalc(); }
      if (route === "agents") renderAgents();
      if (route === "insights") renderInsights();

      window.scrollTo({ top: 0, behavior: "smooth" });
      lucide.createIcons();
    }

    function rerenderActiveViews() {
      if (document.getElementById("homeFeaturedGrid")) renderHomeFeatured();
      if (state.route === "listings") renderListings();
      if (state.route === "property") renderPropertyDetail(state.propertyId);
      renderFavoritesDrawer();
      lucide.createIcons();
    }

    // ==================== PROPERTY CARD TEMPLATE ====================
    function buildPropertyCard(p, isList) {
      const isFav = state.favorites.includes(p.id);
      const isComp = state.compare.includes(p.id);
      const modeLabel = p.mode === "buy" ? "For Sale" : p.mode === "rent" ? "For Rent" : "Commercial";
      return `
        <article class="property-card bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl transition flex ${isList ? 'flex-col sm:flex-row' : 'flex-col'}">
          <div class="relative ${isList ? 'sm:w-72 shrink-0 h-56 sm:h-auto' : 'h-56'} overflow-hidden cursor-pointer open-prop-trigger" data-id="${p.id}">
            <img src="${p.images[0]}" alt="${p.title}" class="property-img w-full h-full object-cover" />
            <div class="absolute top-3 left-3 flex gap-1.5">
              <span class="px-2.5 py-1 rounded-lg bg-emeraldDeep/90 text-white text-[11px] font-semibold">${modeLabel}</span>
              <span class="px-2.5 py-1 rounded-lg bg-champagne text-emeraldDeep text-[11px] font-bold">${p.status}</span>
            </div>
            <div class="absolute top-3 right-3 flex gap-1.5">
              <button type="button" class="fav-toggle-btn p-2 rounded-full ${isFav ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-700 hover:bg-white'} shadow transition" data-id="${p.id}" title="Save property">
                <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-current' : ''}"></i>
              </button>
              <button type="button" class="comp-toggle-btn p-2 rounded-full ${isComp ? 'bg-champagne text-emeraldDeep' : 'bg-white/90 text-slate-700 hover:bg-white'} shadow transition" data-id="${p.id}" title="Compare property">
                <i data-lucide="git-compare" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between gap-2 mb-1">
                <span class="text-xs font-semibold uppercase tracking-wider text-champagneDark">${p.neighborhood}</span>
                <span class="text-xs text-slate-400">${p.type}</span>
              </div>
              <h3 class="font-editorial text-xl font-semibold text-emeraldDeep hover:text-champagneDark cursor-pointer open-prop-trigger" data-id="${p.id}">${p.title}</h3>
              <p class="text-xs text-slate-500 mt-0.5 flex items-center gap-1"><i data-lucide="map-pin" class="w-3.5 h-3.5"></i> ${p.address}</p>
              <div class="font-editorial text-2xl font-bold text-ink mt-3">${fmtPrice(p)}</div>
            </div>
            <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <div class="flex items-center gap-3.5">
                ${p.beds > 0 ? `<span class="flex items-center gap-1"><i data-lucide="bed-double" class="w-3.5 h-3.5 text-emeraldDeep"></i> ${p.beds} Beds</span>` : ''}
                <span class="flex items-center gap-1"><i data-lucide="bath" class="w-3.5 h-3.5 text-emeraldDeep"></i> ${p.baths} Baths</span>
                <span class="flex items-center gap-1"><i data-lucide="maximize-2" class="w-3.5 h-3.5 text-emeraldDeep"></i> ${p.sqft.toLocaleString()} sqft</span>
              </div>
              <button type="button" class="open-prop-trigger font-semibold text-emeraldDeep hover:text-champagneDark" data-id="${p.id}">Details &rarr;</button>
            </div>
          </div>
        </article>
      `;
    }

    // ==================== HOME RENDERS ====================
    function renderHomeCategories() {
      const cats = [
        { type: "Villa", icon: "home", count: PROPERTIES.filter(p => p.type === "Villa").length },
        { type: "Penthouse", icon: "building-2", count: PROPERTIES.filter(p => p.type === "Penthouse").length },
        { type: "Townhouse", icon: "landmark", count: PROPERTIES.filter(p => p.type === "Townhouse").length },
        { type: "Lakehouse", icon: "waves", count: PROPERTIES.filter(p => p.type === "Lakehouse").length },
        { type: "Loft", icon: "layers", count: PROPERTIES.filter(p => p.type === "Loft").length },
        { type: "Commercial", icon: "briefcase", count: PROPERTIES.filter(p => p.type === "Commercial").length }
      ];
      document.getElementById("homeCategoryGrid").innerHTML = cats.map(c => `
        <button type="button" data-cat-type="${c.type}" class="cat-jump-btn p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-champagne hover:shadow-md transition text-left group">
          <div class="w-10 h-10 rounded-xl bg-sageSoft text-emeraldDeep group-hover:bg-emeraldDeep group-hover:text-champagne flex items-center justify-center mb-3 transition">
            <i data-lucide="${c.icon}" class="w-5 h-5"></i>
          </div>
          <div class="font-semibold text-emeraldDeep text-sm">${c.type}s</div>
          <div class="text-xs text-slate-500 mt-0.5">${c.count} available</div>
        </button>
      `).join("");
    }

    function renderHomeFeatured() {
      const featured = PROPERTIES.filter(p => p.featured).slice(0, 6);
      document.getElementById("homeFeaturedGrid").innerHTML = featured.map(p => buildPropertyCard(p, false)).join("");
    }

    function renderHomeInsights() {
      document.getElementById("homeInsightsGrid").innerHTML = ARTICLES.slice(0, 3).map(a => `
        <article class="bg-alabaster rounded-2xl overflow-hidden border border-slate-200/80 hover:shadow-lg transition flex flex-col cursor-pointer open-article-btn" data-art="${a.id}">
          <img src="${a.image}" alt="${a.title}" class="h-44 w-full object-cover" />
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider text-champagneDark">${a.category} · ${a.readTime}</span>
              <h3 class="font-editorial text-lg font-semibold text-emeraldDeep mt-1.5 mb-2">${a.title}</h3>
              <p class="text-xs text-slate-600 leading-relaxed">${a.excerpt}</p>
            </div>
            <div class="mt-4 text-xs font-semibold text-emeraldDeep">Read Article &rarr;</div>
          </div>
        </article>
      `).join("");
    }

    // ==================== LISTINGS RENDER ====================
    function renderListings() {
      const f = state.filters;
      let list = PROPERTIES.filter(p => {
        if (f.mode !== "all" && p.mode !== f.mode) return false;
        if (f.type !== "all" && p.type !== f.type) return false;
        if (f.neighborhood !== "all" && p.neighborhood !== f.neighborhood) return false;
        if (f.maxPrice < 12000000 && p.price > f.maxPrice) return false;
        if (f.minBeds > 0 && p.beds < f.minBeds) return false;
        if (f.search.trim()) {
          const q = f.search.toLowerCase();
          const hay = (p.title + " " + p.neighborhood + " " + p.address + " " + p.type + " " + p.amenities.join(" ")).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        for (const am of f.amenities) {
          if (!p.amenities.includes(am)) return false;
        }
        return true;
      });

      if (f.sort === "price-asc") list.sort((a, b) => a.price - b.price);
      else if (f.sort === "price-desc") list.sort((a, b) => b.price - a.price);
      else if (f.sort === "sqft-desc") list.sort((a, b) => b.sqft - a.sqft);
      else if (f.sort === "newest") list.sort((a, b) => b.year - a.year);

      document.getElementById("listingsCount").textContent = list.length;
      const container = document.getElementById("listingsContainer");
      const empty = document.getElementById("listingsEmpty");

      if (list.length === 0) {
        container.innerHTML = "";
        empty.classList.remove("hidden");
      } else {
        empty.classList.add("hidden");
        container.className = state.viewMode === "list" ? "space-y-5" : "grid grid-cols-1 md:grid-cols-2 gap-6";
        container.innerHTML = list.map(p => buildPropertyCard(p, state.viewMode === "list")).join("");
      }
      lucide.createIcons();
    }

    function syncFilterInputs() {
      document.getElementById("filterSearch").value = state.filters.search;
      document.getElementById("filterMode").value = state.filters.mode;
      document.getElementById("filterType").value = state.filters.type;
      document.getElementById("filterNeighborhood").value = state.filters.neighborhood;
      document.getElementById("filterMaxPrice").value = state.filters.maxPrice;
      document.getElementById("filterMaxPriceLabel").textContent = state.filters.maxPrice >= 12000000 ? "Any" : fmtCurrency(state.filters.maxPrice);
      document.querySelectorAll(".bed-btn").forEach(b => {
        const active = Number(b.dataset.beds) === state.filters.minBeds;
        b.className = active ? "bed-btn py-1.5 rounded-lg text-xs font-semibold bg-emeraldDeep text-white" : "bed-btn py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200";
      });
      document.querySelectorAll(".amenity-cb").forEach(cb => {
        cb.checked = state.filters.amenities.includes(cb.value);
      });
    }

    // ==================== PROPERTY DETAIL RENDER ====================
    function renderPropertyDetail(id) {
      const p = PROPERTIES.find(x => x.id === id) || PROPERTIES[0];
      const agent = AGENTS.find(a => a.id === p.agentId) || AGENTS[0];
      const isFav = state.favorites.includes(p.id);
      const fpKeys = Object.keys(p.floorPlans);
      const estMonthly = p.mode === "rent" ? p.price : Math.round((p.price * 0.8) * (0.0625 / 12) / (1 - Math.pow(1 + 0.0625 / 12, -360)));

      document.getElementById("propertyDetailMount").innerHTML = `
        <button type="button" data-route="listings" class="route-btn inline-flex items-center gap-1.5 text-sm font-semibold text-emeraldDeep hover:text-champagneDark mb-5">
          <i data-lucide="arrow-left" class="w-4 h-4"></i> Back to All Properties
        </button>

        <!-- Gallery -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8">
          <div class="lg:col-span-8 rounded-2xl overflow-hidden h-72 sm:h-[440px] relative shadow-md">
            <img id="detailMainImg" src="${p.images[0]}" alt="${p.title}" class="w-full h-full object-cover" />
            <span class="absolute top-4 left-4 px-3 py-1 rounded-lg bg-emeraldDeep/90 text-white text-xs font-semibold">${p.status}</span>
          </div>
          <div class="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            ${p.images.map((src, i) => `
              <button type="button" class="detail-thumb rounded-xl overflow-hidden h-24 lg:h-[138px] border-2 ${i === 0 ? 'border-champagne' : 'border-transparent'} hover:border-champagne transition focus:outline-none" data-src="${src}">
                <img src="${src}" alt="Gallery view ${i + 1}" class="w-full h-full object-cover" />
              </button>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <!-- Left Info -->
          <div class="lg:col-span-8 space-y-6">
            <div class="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div class="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <span class="text-xs font-bold uppercase tracking-widest text-champagneDark">${p.neighborhood} · ${p.type}</span>
                  <h1 class="font-editorial text-3xl sm:text-4xl font-semibold text-emeraldDeep mt-1">${p.title}</h1>
                  <p class="text-sm text-slate-500 mt-1 flex items-center gap-1.5"><i data-lucide="map-pin" class="w-4 h-4"></i> ${p.address}</p>
                </div>
                <div class="text-left sm:text-right">
                  <div class="font-editorial text-3xl font-bold text-ink">${fmtPrice(p)}</div>
                  <div class="text-xs text-slate-500 mt-0.5">${p.mode === "rent" ? "Monthly Lease" : "Est. " + fmtCurrency(estMonthly) + "/mo (20% down)"}</div>
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 py-5 border-y border-slate-100 my-5 text-center">
                <div class="p-3 rounded-xl bg-sageSoft/60"><div class="font-bold text-emeraldDeep text-lg">${p.beds || "Flex"}</div><div class="text-xs text-slate-500">Bedrooms</div></div>
                <div class="p-3 rounded-xl bg-sageSoft/60"><div class="font-bold text-emeraldDeep text-lg">${p.baths}</div><div class="text-xs text-slate-500">Bathrooms</div></div>
                <div class="p-3 rounded-xl bg-sageSoft/60"><div class="font-bold text-emeraldDeep text-lg">${p.sqft.toLocaleString()}</div><div class="text-xs text-slate-500">Sq Ft</div></div>
                <div class="p-3 rounded-xl bg-sageSoft/60"><div class="font-bold text-emeraldDeep text-lg">${p.year}</div><div class="text-xs text-slate-500">Year Built</div></div>
              </div>

              <h2 class="font-editorial text-2xl font-semibold text-emeraldDeep mb-3">Architectural Overview</h2>
              <p class="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">${p.description}</p>

              <h3 class="font-semibold text-emeraldDeep text-sm uppercase tracking-wider mb-3">Key Features &amp; Amenities</h3>
              <div class="flex flex-wrap gap-2 mb-6">
                ${p.amenities.map(a => `<span class="px-3 py-1.5 rounded-lg bg-sageSoft text-emeraldDeep text-xs font-semibold flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-champagneDark"></i> ${a}</span>`).join("")}
              </div>

              <div class="flex flex-wrap gap-3">
                <button type="button" class="fav-toggle-btn px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50 flex items-center gap-2" data-id="${p.id}">
                  <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'text-rose-500 fill-current' : ''}"></i> ${isFav ? 'Saved in Favorites' : 'Save Property'}
                </button>
                <button type="button" class="comp-toggle-btn px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50 flex items-center gap-2" data-id="${p.id}">
                  <i data-lucide="git-compare" class="w-4 h-4"></i> Add to Compare
                </button>
                <button type="button" id="openInCalcBtn" data-price="${p.price}" class="px-4 py-2 rounded-xl bg-sageSoft text-emeraldDeep text-sm font-semibold hover:bg-emeraldDeep hover:text-white transition">
                  Open in Mortgage Calculator
                </button>
              </div>
            </div>

            <!-- Interactive Floor Plans -->
            <div class="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <h2 class="font-editorial text-2xl font-semibold text-emeraldDeep mb-4">Floor Plan &amp; Spatial Breakdown</h2>
              <div class="flex flex-wrap gap-2 mb-5" id="fpTabs">
                ${fpKeys.map((k, i) => `<button type="button" data-fp="${k}" class="fp-tab-btn px-4 py-2 rounded-xl text-xs font-semibold ${i === 0 ? 'bg-emeraldDeep text-white' : 'bg-sageSoft text-emeraldDeep'}">${k}</button>`).join("")}
              </div>
              <ul id="fpList" class="space-y-2.5 text-sm text-slate-700">
                ${p.floorPlans[fpKeys[0]].map(item => `<li class="p-3 rounded-xl bg-alabaster border border-slate-200/60 flex items-center gap-2.5"><i data-lucide="compass" class="w-4 h-4 text-champagneDark"></i> ${item}</li>`).join("")}
              </ul>
            </div>
          </div>

          <!-- Right Tour Scheduler & Advisor -->
          <div class="lg:col-span-4 space-y-6">
            <div class="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm sticky top-24">
              <div class="flex items-center gap-3.5 pb-5 mb-5 border-b border-slate-100">
                <div class="w-12 h-12 rounded-full bg-emeraldDeep text-champagne font-editorial font-bold text-lg flex items-center justify-center">${agent.initials}</div>
                <div>
                  <div class="font-semibold text-emeraldDeep">${agent.name}</div>
                  <div class="text-xs text-slate-500">${agent.role}</div>
                </div>
              </div>

              <h3 class="font-editorial text-xl font-semibold text-emeraldDeep mb-3">Schedule a Private Tour</h3>
              <form id="tourForm" class="space-y-3.5">
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" data-ttype="In-Person" class="tour-type-btn py-2 rounded-lg text-xs font-semibold bg-emeraldDeep text-white">In-Person</button>
                  <button type="button" data-ttype="Video Call" class="tour-type-btn py-2 rounded-lg text-xs font-semibold bg-sageSoft text-emeraldDeep">Live Video</button>
                </div>
                <input id="tourDate" type="date" required value="2026-12-28" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <select id="tourTime" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                  <option>10:00 AM — Morning Light</option>
                  <option>1:30 PM — Afternoon</option>
                  <option>4:30 PM — Golden Hour</option>
                </select>
                <input id="tourName" type="text" required placeholder="Your Full Name" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <input id="tourEmail" type="email" required placeholder="Your Email" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <button type="submit" class="w-full py-3 rounded-xl bg-champagne hover:bg-champagneDark text-emeraldDeep font-bold text-sm transition">
                  Confirm Private Showing
                </button>
              </form>
              <div id="tourConfirmBox" class="hidden mt-4 p-4 rounded-xl bg-sageSoft text-emeraldDeep text-xs leading-relaxed"></div>
            </div>
          </div>
        </div>
      `;

      // Attach detail-specific listeners
      document.querySelectorAll(".detail-thumb").forEach(btn => {
        btn.addEventListener("click", () => {
          document.getElementById("detailMainImg").src = btn.dataset.src;
          document.querySelectorAll(".detail-thumb").forEach(b => b.classList.replace("border-champagne", "border-transparent"));
          btn.classList.replace("border-transparent", "border-champagne");
        });
      });

      document.querySelectorAll(".fp-tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.fp;
          document.querySelectorAll(".fp-tab-btn").forEach(b => {
            b.className = b === btn ? "fp-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-emeraldDeep text-white" : "fp-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-sageSoft text-emeraldDeep";
          });
          document.getElementById("fpList").innerHTML = p.floorPlans[key].map(item => `<li class="p-3 rounded-xl bg-alabaster border border-slate-200/60 flex items-center gap-2.5"><i data-lucide="compass" class="w-4 h-4 text-champagneDark"></i> ${item}</li>`).join("");
          lucide.createIcons();
        });
      });

      let tourType = "In-Person";
      document.querySelectorAll(".tour-type-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          tourType = btn.dataset.ttype;
          document.querySelectorAll(".tour-type-btn").forEach(b => {
            b.className = b === btn ? "tour-type-btn py-2 rounded-lg text-xs font-semibold bg-emeraldDeep text-white" : "tour-type-btn py-2 rounded-lg text-xs font-semibold bg-sageSoft text-emeraldDeep";
          });
        });
      });

      onEl("tourForm", "submit", (e) => {
        e.preventDefault();
        const dt = document.getElementById("tourDate").value;
        const tm = document.getElementById("tourTime").value;
        const box = document.getElementById("tourConfirmBox");
        box.innerHTML = `<strong>Showing Requested!</strong> ${agent.name} will host your <strong>${tourType}</strong> tour of ${p.title} on <strong>${dt}</strong> (${tm}).`;
        box.classList.remove("hidden");
        showToast("Private tour request confirmed!");
      });

      onEl("openInCalcBtn", "click", () => {
        if (p.price >= 250000) {
          document.getElementById("calcPrice").value = Math.min(12000000, p.price);
        }
        navigate("calculator");
      });

      lucide.createIcons();
    }

    // ==================== NEIGHBORHOODS RENDER ====================
    function renderNeighborhood(idx) {
      state.activeNeighborhood = idx;
      const nb = NEIGHBORHOODS[idx];

      document.getElementById("neighborhoodTabs").innerHTML = NEIGHBORHOODS.map((n, i) => `
        <button type="button" data-nb="${i}" class="nb-tab-btn px-4 py-2 rounded-xl text-sm font-semibold transition ${i === idx ? 'bg-emeraldDeep text-white shadow' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}">
          ${n.name}
        </button>
      `).join("");

      document.querySelectorAll(".nb-tab-btn").forEach(b => {
        b.addEventListener("click", () => renderNeighborhood(Number(b.dataset.nb)));
      });

      document.getElementById("nbImage").src = nb.image;
      document.getElementById("nbTagline").textContent = nb.tagline;
      document.getElementById("nbName").textContent = nb.name;
      document.getElementById("nbDescription").textContent = nb.description;
      document.getElementById("nbWalkScore").textContent = nb.walk;
      document.getElementById("nbTransitScore").textContent = nb.transit;
      document.getElementById("nbGrowth").textContent = nb.growth;
      document.getElementById("nbMedianBadge").textContent = "Median: " + nb.median;
      document.getElementById("nbHighlights").innerHTML = nb.highlights.map(h => `<span class="px-3 py-1.5 rounded-lg bg-sageSoft text-emeraldDeep text-xs font-semibold">${h}</span>`).join("");

      document.getElementById("nbExploreBtn").onclick = () => {
        state.filters.neighborhood = nb.name;
        syncFilterInputs();
        navigate("listings");
      };

      const ctx = document.getElementById("neighborhoodChart").getContext("2d");
      if (nbChartInstance) nbChartInstance.destroy();
      nbChartInstance = new Chart(ctx, {
        type: "line",
        data: {
          labels: ["2022", "2023", "2024", "2025", "2026"],
          datasets: [{
            label: "Median Price ($M)",
            data: nb.trend,
            borderColor: "#0F2C24",
            backgroundColor: "rgba(200, 162, 95, 0.22)",
            fill: true,
            tension: 0.35,
            pointBackgroundColor: "#C8A25F",
            pointRadius: 5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { ticks: { callback: v => "$" + v + "M" }, grid: { color: "#F1F5F9" } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // ==================== CALCULATORS ====================
    function updateMortgageCalc() {
      const price = Number(document.getElementById("calcPrice").value) || 1000000;
      const downPct = Number(document.getElementById("calcDownPct").value) || 20;
      const rate = Number(document.getElementById("calcRate").value) || 6.25;
      const term = Number(document.getElementById("calcTerm").value) || 30;
      const taxPct = Number(document.getElementById("calcTax").value) || 0;
      const ins = Number(document.getElementById("calcIns").value) || 0;
      const hoa = Number(document.getElementById("calcHoa").value) || 0;

      const downAmt = price * (downPct / 100);
      const principal = Math.max(0, price - downAmt);
      const r = (rate / 100) / 12;
      const n = term * 12;
      const pi = r === 0 ? principal / n : principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const tax = (price * (taxPct / 100)) / 12;
      const total = pi + tax + ins + hoa;

      document.getElementById("calcPriceVal").textContent = fmtCurrency(price);
      document.getElementById("calcDownVal").textContent = `${downPct}% (${fmtCurrency(downAmt)})`;
      document.getElementById("calcMonthlyTotal").textContent = fmtCurrency(total);
      document.getElementById("outPI").textContent = fmtCurrency(pi);
      document.getElementById("outTax").textContent = fmtCurrency(tax);
      document.getElementById("outIns").textContent = fmtCurrency(ins);
      document.getElementById("outHoa").textContent = fmtCurrency(hoa);

      // Amortization milestones
      const milestones = [1, 5, 10, 15, term].filter((v, i, a) => v <= term && a.indexOf(v) === i);
      let bal = principal, cumP = 0, cumI = 0;
      const rows = [];
      for (let m = 1; m <= n; m++) {
        const interest = bal * r;
        const prin = Math.min(bal, pi - interest);
        bal = Math.max(0, bal - prin);
        cumP += prin;
        cumI += interest;
        if (m % 12 === 0 && milestones.includes(m / 12)) {
          rows.push(`<tr><td class="py-2.5 pr-4 font-semibold text-emeraldDeep">Year ${m / 12}</td><td class="py-2.5 pr-4 text-right">${fmtCurrency(cumP)}</td><td class="py-2.5 pr-4 text-right text-slate-600">${fmtCurrency(cumI)}</td><td class="py-2.5 text-right font-semibold">${fmtCurrency(bal)}</td></tr>`);
        }
      }
      document.getElementById("amortizationBody").innerHTML = rows.join("");

      const ctx = document.getElementById("mortgageChart").getContext("2d");
      if (mortgageChartInstance) mortgageChartInstance.destroy();
      mortgageChartInstance = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: ["Principal & Interest", "Taxes", "Insurance", "HOA"],
          datasets: [{ data: [Math.round(pi), Math.round(tax), Math.round(ins), Math.round(hoa)], backgroundColor: ["#0F2C24", "#C8A25F", "#4B7F6E", "#CBD5E1"], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: "66%", plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } } } }
      });
    }

    function updateRoiCalc() {
      const price = Math.max(1, Number(document.getElementById("roiPrice").value) || 1);
      const rent = Number(document.getElementById("roiRent").value) || 0;
      const opex = Number(document.getElementById("roiExpenses").value) || 0;
      const vac = Number(document.getElementById("roiVacancy").value) || 0;

      const grossAnnual = rent * 12;
      const effectiveGross = grossAnnual * (1 - vac / 100);
      const noi = effectiveGross - (opex * 12);
      const capRate = (noi / price) * 100;
      const grossYield = (grossAnnual / price) * 100;

      document.getElementById("roiNoi").textContent = fmtCurrency(noi);
      document.getElementById("roiCapRate").textContent = capRate.toFixed(2) + "%";
      document.getElementById("roiYield").textContent = grossYield.toFixed(2) + "%";
    }

    // ==================== AGENTS & INSIGHTS ====================
    function renderAgents() {
      const list = state.agentSpec === "all" ? AGENTS : AGENTS.filter(a => a.specialty === state.agentSpec);
      document.getElementById("agentsGrid").innerHTML = list.map(a => `
        <div class="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-4 mb-4">
              <div class="w-14 h-14 rounded-2xl bg-emeraldDeep text-champagne font-editorial text-xl font-bold flex items-center justify-center shrink-0">${a.initials}</div>
              <div>
                <h3 class="font-editorial text-xl font-semibold text-emeraldDeep">${a.name}</h3>
                <div class="text-xs font-semibold text-champagneDark">${a.role}</div>
              </div>
            </div>
            <p class="text-sm text-slate-600 leading-relaxed mb-4">${a.bio}</p>
            <div class="grid grid-cols-2 gap-2 text-xs bg-sageSoft/60 p-3 rounded-xl mb-5">
              <div><span class="text-slate-500 block">Career Volume</span><strong class="text-emeraldDeep">${a.volume}</strong></div>
              <div><span class="text-slate-500 block">Languages</span><strong class="text-emeraldDeep">${a.languages}</strong></div>
            </div>
          </div>
          <div class="flex gap-2">
            <button type="button" data-route="contact" class="route-btn flex-1 py-2.5 rounded-xl bg-emeraldDeep hover:bg-emeraldMid text-white text-xs font-semibold transition">Contact Advisor</button>
            <button type="button" data-route="listings" class="route-btn px-4 py-2.5 rounded-xl bg-sageSoft text-emeraldDeep text-xs font-semibold hover:bg-emeraldDeep/15 transition">Listings</button>
          </div>
        </div>
      `).join("");
    }

    function renderInsights() {
      const list = state.insightCat === "all" ? ARTICLES : ARTICLES.filter(a => a.category === state.insightCat);
      document.getElementById("insightsFullGrid").innerHTML = list.map(a => `
        <article class="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-lg transition flex flex-col cursor-pointer open-article-btn" data-art="${a.id}">
          <img src="${a.image}" alt="${a.title}" class="h-48 w-full object-cover" />
          <div class="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-champagneDark mb-1.5">${a.category} · ${a.date}</div>
              <h3 class="font-editorial text-xl font-semibold text-emeraldDeep mb-2">${a.title}</h3>
              <p class="text-sm text-slate-600 leading-relaxed">${a.excerpt}</p>
            </div>
            <div class="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emeraldDeep">
              <span>${a.readTime}</span>
              <span>Read Full Report &rarr;</span>
            </div>
          </div>
        </article>
      `).join("");
    }

    function openArticleModal(artId) {
      const a = ARTICLES.find(x => x.id === artId);
      if (!a) return;
      document.getElementById("articleModalCat").textContent = `${a.category} · ${a.date} · ${a.readTime}`;
      document.getElementById("articleModalBody").innerHTML = `
        <h2 class="font-editorial text-2xl sm:text-3xl font-semibold text-emeraldDeep">${a.title}</h2>
        <img src="${a.image}" alt="${a.title}" class="w-full h-60 object-cover rounded-xl" />
        ${a.body.map(p => `<p class="text-slate-700 text-sm sm:text-base leading-relaxed">${p}</p>`).join("")}
      `;
      document.getElementById("articleModal").classList.remove("hidden");
    }

    // ==================== FAVORITES & COMPARE MODALS ====================
    function renderFavoritesDrawer() {
      const mount = document.getElementById("favoritesList");
      if (state.favorites.length === 0) {
        mount.innerHTML = `<div class="text-center py-12 text-slate-500 text-sm">You haven't saved any properties yet. Click the heart icon on any listing to bookmark it here.</div>`;
        return;
      }
      mount.innerHTML = state.favorites.map(id => {
        const p = PROPERTIES.find(x => x.id === id);
        if (!p) return "";
        return `
          <div class="flex gap-3 p-3 rounded-xl border border-slate-200 items-center">
            <img src="${p.images[0]}" alt="${p.title}" class="w-20 h-16 rounded-lg object-cover shrink-0 cursor-pointer open-prop-trigger" data-id="${p.id}" />
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-emeraldDeep text-sm truncate cursor-pointer open-prop-trigger" data-id="${p.id}">${p.title}</div>
              <div class="text-xs text-slate-500">${p.neighborhood}</div>
              <div class="font-bold text-sm text-ink mt-0.5">${fmtPrice(p)}</div>
            </div>
            <button type="button" class="fav-toggle-btn p-1.5 text-slate-400 hover:text-rose-500" data-id="${p.id}" title="Remove"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
          </div>
        `;
      }).join("");
      lucide.createIcons();
    }

    function openCompareModal() {
      const items = state.compare.map(id => PROPERTIES.find(x => x.id === id)).filter(Boolean);
      if (items.length === 0) return;
      document.getElementById("compareTableMount").innerHTML = `
        <table class="w-full text-sm text-left border-collapse">
          <thead>
            <tr class="border-b border-slate-200">
              <th class="py-3 pr-4 text-xs uppercase text-slate-500 w-36">Attribute</th>
              ${items.map(p => `
                <th class="py-3 px-4 min-w-[200px]">
                  <img src="${p.images[0]}" alt="${p.title}" class="w-full h-32 object-cover rounded-xl mb-2" />
                  <div class="font-editorial text-base text-emeraldDeep">${p.title}</div>
                </th>
              `).join("")}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">Price</td>${items.map(p => `<td class="py-3 px-4 font-bold text-emeraldDeep">${fmtPrice(p)}</td>`).join("")}</tr>
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">District</td>${items.map(p => `<td class="py-3 px-4">${p.neighborhood}</td>`).join("")}</tr>
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">Type</td>${items.map(p => `<td class="py-3 px-4">${p.type}</td>`).join("")}</tr>
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">Area</td>${items.map(p => `<td class="py-3 px-4">${p.sqft.toLocaleString()} sq ft</td>`).join("")}</tr>
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">Beds / Baths</td>${items.map(p => `<td class="py-3 px-4">${p.beds || "Flex"} bd · ${p.baths} ba</td>`).join("")}</tr>
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">Year Built</td>${items.map(p => `<td class="py-3 px-4">${p.year}</td>`).join("")}</tr>
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">HOA / Month</td>${items.map(p => `<td class="py-3 px-4">${p.hoa ? fmtCurrency(p.hoa) : "None"}</td>`).join("")}</tr>
            <tr><td class="py-3 pr-4 font-semibold text-slate-600">Amenities</td>${items.map(p => `<td class="py-3 px-4 text-xs">${p.amenities.join(", ")}</td>`).join("")}</tr>
          </tbody>
        </table>
      `;
      document.getElementById("compareModal").classList.remove("hidden");
    }

    function renderFaqs() {
      document.getElementById("faqList").innerHTML = FAQS.map((f, i) => `
        <div class="border border-slate-200 rounded-xl overflow-hidden">
          <button type="button" class="faq-btn w-full text-left px-4 py-3 text-sm font-semibold text-emeraldDeep flex items-center justify-between hover:bg-slate-50" data-faq="${i}">
            <span>${f.q}</span>
            <i data-lucide="chevron-down" class="w-4 h-4 shrink-0"></i>
          </button>
          <div id="faq-ans-${i}" class="hidden px-4 pb-3.5 text-xs text-slate-600 leading-relaxed">${f.a}</div>
        </div>
      `).join("");
    }

    // ==================== GLOBAL EVENT DELEGATION & INIT ====================
    document.addEventListener("click", (e) => {
      const routeBtn = e.target.closest(".route-btn");
      if (routeBtn) {
        navigate(routeBtn.dataset.route);
        return;
      }
      const favBtn = e.target.closest(".fav-toggle-btn");
      if (favBtn) {
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.id);
        return;
      }
      const compBtn = e.target.closest(".comp-toggle-btn");
      if (compBtn) {
        e.stopPropagation();
        toggleCompare(compBtn.dataset.id);
        return;
      }
      const propTrig = e.target.closest(".open-prop-trigger");
      if (propTrig) {
        document.getElementById("favoritesDrawer").classList.add("hidden");
        navigate("property", propTrig.dataset.id);
        return;
      }
      const catBtn = e.target.closest(".cat-jump-btn");
      if (catBtn) {
        state.filters.type = catBtn.dataset.catType;
        syncFilterInputs();
        navigate("listings");
        return;
      }
      const artBtn = e.target.closest(".open-article-btn");
      if (artBtn) {
        openArticleModal(artBtn.dataset.art);
        return;
      }
      const faqBtn = e.target.closest(".faq-btn");
      if (faqBtn) {
        document.getElementById("faq-ans-" + faqBtn.dataset.faq).classList.toggle("hidden");
        return;
      }
    });

    // Mobile Menu
    onEl("mobileMenuBtn", "click", () => {
      document.getElementById("mobileNav").classList.toggle("hidden");
    });

    // Hero Search
    document.querySelectorAll(".hero-mode-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.heroMode = btn.dataset.mode;
        document.querySelectorAll(".hero-mode-btn").forEach(b => {
          b.className = b === btn ? "hero-mode-btn px-4 py-1.5 rounded-lg text-sm font-semibold bg-emeraldDeep text-white transition" : "hero-mode-btn px-4 py-1.5 rounded-lg text-sm font-medium bg-sageSoft text-emeraldDeep hover:bg-emeraldDeep/10 transition";
        });
      });
    });

    onEl("heroSearchForm", "submit", (e) => {
      e.preventDefault();
      state.filters.mode = state.heroMode;
      state.filters.search = document.getElementById("heroQuery").value;
      state.filters.type = document.getElementById("heroType").value;
      const b = document.getElementById("heroBudget").value;
      state.filters.maxPrice = b === "any" ? 12000000 : Number(b);
      syncFilterInputs();
      navigate("listings");
    });

    // Listings Filters
    onEl("filterSearch", "input", (e) => { state.filters.search = e.target.value; renderListings(); });
    onEl("filterMode", "change", (e) => { state.filters.mode = e.target.value; renderListings(); });
    onEl("filterType", "change", (e) => { state.filters.type = e.target.value; renderListings(); });
    onEl("filterNeighborhood", "change", (e) => { state.filters.neighborhood = e.target.value; renderListings(); });
    onEl("filterMaxPrice", "input", (e) => {
      state.filters.maxPrice = Number(e.target.value);
      document.getElementById("filterMaxPriceLabel").textContent = state.filters.maxPrice >= 12000000 ? "Any" : fmtCurrency(state.filters.maxPrice);
      renderListings();
    });
    document.querySelectorAll(".bed-btn").forEach(btn => {
      btn.addEventListener("click", () => { state.filters.minBeds = Number(btn.dataset.beds); syncFilterInputs(); renderListings(); });
    });
    document.querySelectorAll(".amenity-cb").forEach(cb => {
      cb.addEventListener("change", () => {
        state.filters.amenities = Array.from(document.querySelectorAll(".amenity-cb:checked")).map(x => x.value);
        renderListings();
      });
    });
    onEl("listingsSort", "change", (e) => { state.filters.sort = e.target.value; renderListings(); });
    onEl("viewGridBtn", "click", () => {
      state.viewMode = "grid";
      document.getElementById("viewGridBtn").className = "p-2 bg-emeraldDeep text-white";
      document.getElementById("viewListBtn").className = "p-2 bg-white text-slate-600 hover:bg-slate-50";
      renderListings();
    });
    onEl("viewListBtn", "click", () => {
      state.viewMode = "list";
      document.getElementById("viewListBtn").className = "p-2 bg-emeraldDeep text-white";
      document.getElementById("viewGridBtn").className = "p-2 bg-white text-slate-600 hover:bg-slate-50";
      renderListings();
    });
    function resetFilters() {
      state.filters = { search: "", mode: "all", type: "all", neighborhood: "all", maxPrice: 12000000, minBeds: 0, amenities: [], sort: "featured" };
      document.getElementById("listingsSort").value = "featured";
      syncFilterInputs();
      renderListings();
    }
    onEl("resetFiltersBtn", "click", resetFilters);
    onEl("emptyResetBtn", "click", resetFilters);

    // Calculator Tabs & Listeners
    onEl("calcTabMortgage", "click", () => {
      document.getElementById("calcMortgagePanel").classList.remove("hidden");
      document.getElementById("calcRoiPanel").classList.add("hidden");
      document.getElementById("calcTabMortgage").className = "px-5 py-2.5 rounded-xl bg-emeraldDeep text-white text-sm font-semibold transition";
      document.getElementById("calcTabRoi").className = "px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition";
    });
    onEl("calcTabRoi", "click", () => {
      document.getElementById("calcRoiPanel").classList.remove("hidden");
      document.getElementById("calcMortgagePanel").classList.add("hidden");
      document.getElementById("calcTabRoi").className = "px-5 py-2.5 rounded-xl bg-emeraldDeep text-white text-sm font-semibold transition";
      document.getElementById("calcTabMortgage").className = "px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition";
      updateRoiCalc();
    });
    ["calcPrice", "calcDownPct", "calcRate", "calcTerm", "calcTax", "calcIns", "calcHoa"].forEach(id => {
      document.getElementById(id).addEventListener("input", updateMortgageCalc);
    });
    ["roiPrice", "roiRent", "roiExpenses", "roiVacancy"].forEach(id => {
      document.getElementById(id).addEventListener("input", updateRoiCalc);
    });

    // Agents & Insights Filters
    document.querySelectorAll(".agent-spec-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.agentSpec = btn.dataset.spec;
        document.querySelectorAll(".agent-spec-btn").forEach(b => {
          b.className = b === btn ? "agent-spec-btn px-4 py-2 rounded-xl bg-emeraldDeep text-white text-sm font-semibold" : "agent-spec-btn px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50";
        });
        renderAgents();
      });
    });
    document.querySelectorAll(".insight-cat-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.insightCat = btn.dataset.cat;
        document.querySelectorAll(".insight-cat-btn").forEach(b => {
          b.className = b === btn ? "insight-cat-btn px-4 py-2 rounded-xl bg-emeraldDeep text-white text-sm font-semibold" : "insight-cat-btn px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium";
        });
        renderInsights();
      });
    });

    // Valuation Form
    onEl("valuationForm", "submit", (e) => {
      e.preventDefault();
      const basePerSqft = Number(document.getElementById("valDistrict").value);
      const typeMult = Number(document.getElementById("valType").value);
      const sqft = Number(document.getElementById("valSqft").value) || 2500;
      const beds = Number(document.getElementById("valBeds").value) || 3;
      const condMult = Number(document.getElementById("valCondition").value);
      const est = sqft * basePerSqft * typeMult * condMult + (beds * 35000);
      const low = est * 0.94, high = est * 1.06;
      document.getElementById("valRangeText").textContent = `${fmtCurrency(low)} – ${fmtCurrency(high)}`;
      document.getElementById("valDetailText").textContent = `Based on ${sqft.toLocaleString()} sq ft (${fmtCurrency(est / sqft)}/sq ft estimated) and current district buyer demand.`;
      document.getElementById("valuationResult").classList.remove("hidden");
      showToast("Valuation estimate ready!");
    });

    // Forms (Newsletter & Contact)
    onEl("newsletterForm", "submit", (e) => {
      e.preventDefault();
      document.getElementById("newsletterEmail").value = "";
      showToast("Subscribed to Aurelia Private Pocket Listings!");
    });
    onEl("contactForm", "submit", (e) => {
      e.preventDefault();
      e.target.reset();
      showToast("Thank you! An Aurelia advisor will respond within 2 hours.");
    });

    // Drawers & Modals
    onEl("openFavoritesBtn", "click", () => {
      renderFavoritesDrawer();
      document.getElementById("favoritesDrawer").classList.remove("hidden");
    });
    onEl("closeFavoritesBtn", "click", () => document.getElementById("favoritesDrawer").classList.add("hidden"));
    onEl("favoritesBackdrop", "click", () => document.getElementById("favoritesDrawer").classList.add("hidden"));

    onEl("openCompareModalBtn", "click", openCompareModal);
    onEl("closeCompareModalBtn", "click", () => document.getElementById("compareModal").classList.add("hidden"));
    onEl("compareBackdrop", "click", () => document.getElementById("compareModal").classList.add("hidden"));
    onEl("clearCompareBtn", "click", () => { state.compare = []; updateCompareBar(); rerenderActiveViews(); });

    onEl("closeArticleModalBtn", "click", () => document.getElementById("articleModal").classList.add("hidden"));
    onEl("articleBackdrop", "click", () => document.getElementById("articleModal").classList.add("hidden"));

    // Boot for current HTML page
    try {
      const savedF = JSON.parse(sessionStorage.getItem("aurelia_filters") || "null");
      if (savedF) Object.assign(state.filters, savedF);
    } catch (e) {}
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("id")) state.propertyId = urlParams.get("id");
    if (document.getElementById("homeCategoryGrid")) renderHomeCategories();
    if (document.getElementById("homeFeaturedGrid")) if (document.getElementById("homeFeaturedGrid")) renderHomeFeatured();
    if (document.getElementById("homeInsightsGrid")) renderHomeInsights();
    if (document.getElementById("faqList")) renderFaqs();
    if (document.getElementById("filterSearch")) syncFilterInputs();
    updateFavBadge();
    navigate(CURRENT_PAGE, state.propertyId);

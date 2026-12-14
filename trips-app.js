"use strict";

(function () {
    const email = localStorage.getItem("travelUser");
    let users = [];
    try {
        users = JSON.parse(localStorage.getItem("travelUsers") || "[]");
    } catch {}
    if (!email || !Array.isArray(users) || !users.some(user => user?.email === email)) {
        window.location.replace("index.html");
        return;
    }

    document.documentElement.classList.add("safarly-authed");
    document.getElementById("mainApp").style.display = "block";

    const tripsGrid = document.getElementById("tripsGrid");
    const tripForm = document.getElementById("tripForm");
    const tripModal = document.getElementById("tripFormModal");
    const routeModal = document.getElementById("routeMapModal");
    const storageKey = "travelTrips";
    let activeTripId = null;
    let pendingDeleteId = null;
    let routeMap = null;
    let streetLayer = null;
    let satelliteLayer = null;
    let activeLayer = "streets";
    let companyOffers = [];

    const ROUTES = [
        {
            match: ["petra", "البتراء", "البترا"],
            stops: [
                { name: "Petra Visitor Center", lat: 30.3287, lon: 35.4444, note: "Start at the visitor center" },
                { name: "The Siq", lat: 30.3224, lon: 35.4491, note: "Walk through the sandstone canyon" },
                { name: "The Treasury", lat: 30.3227, lon: 35.4510, note: "The iconic Al-Khazneh viewpoint" },
                { name: "Royal Tombs", lat: 30.3286, lon: 35.4495, note: "Explore the carved hillside tombs" },
                { name: "The Monastery (Ad Deir)", lat: 30.3290, lon: 35.4308, note: "Optional longer uphill walk" }
            ]
        },
        {
            match: ["wadi rum", "وادي رم"],
            stops: [
                { name: "Wadi Rum Visitor Center", lat: 29.5759, lon: 35.4211, note: "Begin at the protected-area entrance" },
                { name: "Seven Pillars of Wisdom", lat: 29.5688, lon: 35.4238, note: "Desert rock formation viewpoint" },
                { name: "Lawrence's Spring", lat: 29.5763, lon: 35.4405, note: "Short walk to the spring" },
                { name: "Um Fruth Rock Bridge", lat: 29.5667, lon: 35.4154, note: "Sandstone arch viewpoint" }
            ]
        },
        {
            match: ["marrakech", "مراكش"],
            stops: [
                { name: "Jemaa el-Fnaa", lat: 31.6258, lon: -7.9891, note: "Start in the central square" },
                { name: "Koutoubia Mosque", lat: 31.6238, lon: -7.9936, note: "View the gardens and minaret" },
                { name: "Bahia Palace", lat: 31.6218, lon: -7.9819, note: "Explore the historic palace" },
                { name: "Souk Semmarine", lat: 31.6292, lon: -7.9892, note: "Walk through the old souks" }
            ]
        },
        {
            match: ["paris", "باريس"],
            stops: [
                { name: "Eiffel Tower", lat: 48.8584, lon: 2.2945, note: "Begin on the Champ de Mars" },
                { name: "Arc de Triomphe", lat: 48.8738, lon: 2.2950, note: "Walk along the Champs-Élysées" },
                { name: "Place de la Concorde", lat: 48.8656, lon: 2.3212, note: "Continue toward the Tuileries" },
                { name: "Louvre Museum", lat: 48.8606, lon: 2.3376, note: "Finish at the Louvre courtyard" }
            ]
        },
        {
            match: ["venice", "venezia", "البندقية", "فينيسيا"],
            stops: [
                { name: "Piazza San Marco", lat: 45.4342, lon: 12.3388, note: "Start at St Mark's Square" },
                { name: "Rialto Bridge", lat: 45.4380, lon: 12.3359, note: "Cross the Grand Canal" },
                { name: "Campo Santa Maria Formosa", lat: 45.4368, lon: 12.3420, note: "Explore the quiet lanes" },
                { name: "Bridge of Sighs", lat: 45.4340, lon: 12.3403, note: "Return toward the waterfront" }
            ]
        },
        {
            match: ["kyoto", "كيوتو"],
            stops: [
                { name: "Fushimi Inari Taisha", lat: 34.9671, lon: 135.7727, note: "Walk through the torii gates" },
                { name: "Kiyomizu-dera", lat: 34.9949, lon: 135.7850, note: "Temple and hillside views" },
                { name: "Sannenzaka", lat: 34.9975, lon: 135.7804, note: "Historic pedestrian lanes" },
                { name: "Gion", lat: 35.0036, lon: 135.7785, note: "Finish in Kyoto's traditional district" }
            ]
        },
        {
            match: ["dubai", "دبي"],
            stops: [
                { name: "Dubai Mall", lat: 25.1985, lon: 55.2796, note: "Start in Downtown Dubai" },
                { name: "Burj Khalifa", lat: 25.1972, lon: 55.2744, note: "View the tower from the plaza" },
                { name: "Souk Al Bahar", lat: 25.1954, lon: 55.2774, note: "Walk across the waterfront bridge" },
                { name: "Dubai Fountain", lat: 25.1952, lon: 55.2754, note: "Finish at the fountain promenade" }
            ]
        },
        {
            match: ["amsterdam", "أمستردام"],
            stops: [
                { name: "Dam Square", lat: 52.3731, lon: 4.8932, note: "Start in the historic center" },
                { name: "Anne Frank House", lat: 52.3752, lon: 4.8840, note: "Along the Prinsengracht canal" },
                { name: "Jordaan", lat: 52.3767, lon: 4.8795, note: "Explore the canal-side neighborhood" },
                { name: "Rijksmuseum", lat: 52.3600, lon: 4.8852, note: "Finish at Museumplein" }
            ]
        },
        {
            match: ["santorini", "سانتوريني"],
            stops: [
                { name: "Fira", lat: 36.4165, lon: 25.4324, note: "Begin along the caldera path" },
                { name: "Firostefani", lat: 36.4297, lon: 25.4282, note: "Cliffside village viewpoint" },
                { name: "Imerovigli", lat: 36.4331, lon: 25.4243, note: "Follow the caldera trail" },
                { name: "Oia", lat: 36.4618, lon: 25.3753, note: "Finish in the village center" }
            ]
        },
        {
            match: ["cappadocia", "kapadokya", "كابادوكيا"],
            stops: [
                { name: "Göreme Open Air Museum", lat: 38.6403, lon: 34.8456, note: "Start among the rock-cut churches" },
                { name: "Göreme Viewpoint", lat: 38.6438, lon: 34.8300, note: "Look over the valley" },
                { name: "Love Valley Viewpoint", lat: 38.6720, lon: 34.8350, note: "See the fairy chimneys" },
                { name: "Uçhisar Castle", lat: 38.6307, lon: 34.8055, note: "Finish above the valley" }
            ]
        },
        {
            match: ["bali", "ubud", "بالي"],
            stops: [
                { name: "Ubud Palace", lat: -8.5069, lon: 115.2625, note: "Start in central Ubud" },
                { name: "Saraswati Temple", lat: -8.5067, lon: 115.2610, note: "Walk by the lotus pond" },
                { name: "Campuhan Ridge Walk", lat: -8.4990, lon: 115.2527, note: "Follow the ridge trail" },
                { name: "Ubud Art Market", lat: -8.5070, lon: 115.2621, note: "Return to the town center" }
            ]
        },
        {
            match: ["swiss alps", "interlaken", "سويسرا"],
            stops: [
                { name: "Interlaken Ost", lat: 46.6900, lon: 7.8680, note: "Start at the station" },
                { name: "Höhematte Park", lat: 46.6860, lon: 7.8590, note: "Open view toward the Jungfrau" },
                { name: "Unterseen Old Town", lat: 46.6868, lon: 7.8470, note: "Explore the old town" },
                { name: "Harder Kulm Railway", lat: 46.6911, lon: 7.8637, note: "Optional mountain viewpoint" }
            ]
        },
        {
            match: ["maldives", "malé", "male", "المالديف"],
            stops: [
                { name: "Malé Fish Market", lat: 4.1775, lon: 73.5109, note: "Start in the capital" },
                { name: "Republic Square", lat: 4.1765, lon: 73.5093, note: "Walk by the waterfront" },
                { name: "Grand Friday Mosque", lat: 4.1750, lon: 73.5085, note: "Visit the city landmark" },
                { name: "Sultan Park", lat: 4.1756, lon: 73.5102, note: "Finish in the central gardens" }
            ]
        }
    ];

    function safeGetTrips() {
        try {
            const trips = JSON.parse(localStorage.getItem(storageKey) || "[]");
            return Array.isArray(trips) ? trips : [];
        } catch {
            return [];
        }
    }

    function saveTrips(trips) {
        localStorage.setItem(storageKey, JSON.stringify(trips));
    }

    function tripCurrency(trip) {
        if (trip.currency) return trip.currency;
        const price = String(trip.price || "");
        if (price.includes("₪")) return "ILS";
        if (price.includes("€")) return "EUR";
        if (price.includes("JOD")) return "JOD";
        return "USD";
    }

    function tripAmount(trip) {
        if (Number.isFinite(Number(trip.amount))) return Number(trip.amount);
        const raw = String(trip.price || "0");
        const parsed = Number(raw.replace(/[^0-9.-]/g, ""));
        return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
    }

    function formatMoney(amount, currency) {
        try {
            return new Intl.NumberFormat(navigator.language || "en", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
        } catch {
            return `${Number(amount).toFixed(2)} ${currency}`;
        }
    }

    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function routeFor(trip) {
        const target = `${trip.name || ""} ${trip.country || ""}`.toLocaleLowerCase();
        return ROUTES.find(route => route.match.some(name => target.includes(name.toLocaleLowerCase())))?.stops || [];
    }

    function renderTrips() {
        const trips = safeGetTrips();
        const visibleTrips = trips.filter(trip => {
            const query = document.getElementById("searchInput").value.trim().toLocaleLowerCase();
            return !query || `${trip.name} ${trip.country} ${trip.agency || ""}`.toLocaleLowerCase().includes(query);
        });
        const sort = document.getElementById("tripSort").value;
        if (sort === "budget-asc") visibleTrips.sort((a, b) => tripAmount(a) - tripAmount(b));
        else if (sort === "budget-desc") visibleTrips.sort((a, b) => tripAmount(b) - tripAmount(a));
        else if (sort === "date-asc") visibleTrips.sort((a, b) => String(a.startDate || "").localeCompare(String(b.startDate || "")));
        else visibleTrips.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

        tripsGrid.innerHTML = visibleTrips.map(trip => {
            const currency = tripCurrency(trip);
            const activities = Array.isArray(trip.experiences) ? trip.experiences : [];
            return `
                <article class="trip-card" id="trip-${escapeHtml(trip.id)}">
                    <div class="trip-card-top">
                        <span class="trip-status">${escapeHtml(trip.status || "planning")}</span>
                        <span class="trip-card-price">${formatMoney(tripAmount(trip), currency)}</span>
                    </div>
                    <h3>${escapeHtml(trip.name)}${trip.country ? `, ${escapeHtml(trip.country)}` : ""}</h3>
                    <p class="trip-card-meta">${trip.departure ? `From ${escapeHtml(trip.departure)} · ` : ""}${trip.days ? `${Number(trip.days)} days · ` : ""}${trip.travelers ? `${Number(trip.travelers)} traveler${Number(trip.travelers) === 1 ? "" : "s"}` : ""}</p>
                    ${trip.startDate || trip.endDate ? `<p class="trip-card-meta">${escapeHtml(trip.startDate || "Date not set")} → ${escapeHtml(trip.endDate || "Date not set")}</p>` : ""}
                    ${trip.agency ? `<p class="trip-card-meta">Company: ${escapeHtml(trip.agency)}</p>` : ""}
                    ${trip.notes ? `<p class="trip-card-notes">${escapeHtml(trip.notes)}</p>` : ""}
                    ${activities.length ? `<ul class="trip-experiences-list">${activities.map(item => `<li>${escapeHtml(item.title)} · ${escapeHtml(item.companyName)} · ${formatMoney(Number(item.price), item.currency || currency)}</li>`).join("")}</ul>` : ""}
                    <div class="trip-card-actions">
                        <button class="route-open-btn" type="button" data-open-route="${escapeHtml(trip.id)}"><i class="fa-solid fa-map-location-dot"></i> View route</button>
                        <button type="button" data-edit-trip="${escapeHtml(trip.id)}">Edit</button>
                        <button type="button" data-delete-trip="${escapeHtml(trip.id)}">Delete</button>
                    </div>
                </article>`;
        }).join("");

        document.getElementById("tripsEmptyState").hidden = trips.length > 0;
        document.getElementById("tripsGrid").hidden = visibleTrips.length === 0;
        document.getElementById("tripResultsCount").textContent = `${String(visibleTrips.length).padStart(2, "0")} TRIPS`;
        document.getElementById("kpiTripCount").textContent = String(trips.length);
        document.getElementById("kpiTripSub").textContent = trips.length ? `${trips.length} saved journey${trips.length === 1 ? "" : "s"}` : "No trips planned yet";
        const usdTrips = trips.filter(trip => tripCurrency(trip) === "USD");
        const usdTotal = usdTrips.reduce((sum, trip) => sum + tripAmount(trip), 0);
        const currencies = new Set(trips.map(tripCurrency));
        const onlyCurrency = currencies.size === 1 ? [...currencies][0] : "USD";
        const sameCurrencyTotal = trips.reduce((sum, trip) => sum + (tripCurrency(trip) === onlyCurrency ? tripAmount(trip) : 0), 0);
        document.getElementById("kpiTotalBudget").textContent = currencies.size > 1 ? "Mixed currencies" : formatMoney(sameCurrencyTotal, onlyCurrency);
        document.getElementById("kpiAvgBudget").textContent = trips.length ? `${usdTrips.length} USD-priced ${usdTrips.length === 1 ? "trip" : "trips"}` : "Add a trip to see its budget";
        const days = trips.reduce((total, trip) => total + (Number(trip.days) || 0), 0);
        const travelers = trips.reduce((total, trip) => total + (Number(trip.travelers) || 0), 0);
        document.getElementById("kpiDaysTravelers").textContent = `${days} day${days === 1 ? "" : "s"}`;
        document.getElementById("kpiTravelerSub").textContent = `${travelers} total traveler${travelers === 1 ? "" : "s"}`;
        document.getElementById("toolbarSummaryText").textContent = `${trips.length} ${trips.length === 1 ? "journey" : "journeys"}`;
        ["countAllTrips", "countPlanningTrips", "countConfirmedTrips", "countCompletedTrips"].forEach((id, index) => {
            const status = ["all", "planning", "confirmed", "completed"][index];
            const count = status === "all" ? trips.length : trips.filter(trip => (trip.status || "planning") === status).length;
            document.getElementById(id).textContent = String(count);
        });
        updateBudgetGoal(trips);
        const emptyHeading = document.getElementById("emptyStateTitle");
        if (emptyHeading) emptyHeading.textContent = trips.length ? "No trips match your search" : "No trips planned yet";
    }

    function updateBudgetGoal(trips = safeGetTrips()) {
        const goal = Number(localStorage.getItem("travelBudgetLimit")) || 2500;
        const total = trips.filter(trip => tripCurrency(trip) === "USD").reduce((sum, trip) => sum + tripAmount(trip), 0);
        const remaining = goal - total;
        document.getElementById("kpiBudgetTarget").textContent = formatMoney(goal, "USD");
        document.getElementById("kpiBudgetRemaining").textContent = remaining >= 0
            ? `${formatMoney(remaining, "USD")} remaining`
            : `${formatMoney(Math.abs(remaining), "USD")} over target`;
        document.getElementById("progressSpentLabel").textContent = `USD-priced trips: ${formatMoney(total, "USD")}`;
        document.getElementById("progressLimitLabel").textContent = `Target limit: ${formatMoney(goal, "USD")}`;
        document.getElementById("budgetStatusPill").textContent = `${Math.min(100, Math.round(total / goal * 100))}% used`;
        document.getElementById("budgetProgressFill").style.width = `${Math.min(100, total / goal * 100)}%`;
        document.getElementById("budgetProgressFill").classList.toggle("over-budget", remaining < 0);
        document.getElementById("kpiBudgetRemaining").classList.toggle("status-over", remaining < 0);
    }

    function estimateTripCost() {
        const days = Math.max(1, Number(document.getElementById("tripDays").value) || 1);
        const travelers = Math.max(1, Number(document.getElementById("tripTravelers").value) || 1);
        const nights = Math.max(0, days - 1);
        const transport = Math.max(0, Number(document.getElementById("budgetTransport").value) || 0);
        const stay = Math.max(0, Number(document.getElementById("budgetAccommodation").value) || 0) * nights;
        const food = Math.max(0, Number(document.getElementById("budgetFood").value) || 0) * days;
        const activities = Math.max(0, Number(document.getElementById("budgetActivities").value) || 0);
        const perPerson = transport + stay + food + activities;
        const total = perPerson * travelers;
        document.getElementById("liveGrandTotal").textContent = formatMoney(total, "USD");
        document.getElementById("livePerPerson").textContent = formatMoney(perPerson, "USD");
        document.getElementById("livePerDay").textContent = formatMoney(perPerson / days, "USD");
        document.getElementById("calcTransport").textContent = formatMoney(transport * travelers, "USD");
        document.getElementById("calcAccom").textContent = formatMoney(stay * travelers, "USD");
        document.getElementById("calcFood").textContent = formatMoney(food * travelers, "USD");
        document.getElementById("calcActivities").textContent = formatMoney(activities * travelers, "USD");
        document.getElementById("liveDepartureNote").textContent = "Planning estimate · USD · not a company quote";
        return { total, days, travelers };
    }

    function openNewTrip(trip = null) {
        tripForm.reset();
        document.getElementById("tripId").value = trip?.id || "";
        document.getElementById("tripName").value = trip?.name || "";
        document.getElementById("tripCountry").value = trip?.country || "";
        const departureSelect = document.getElementById("tripDeparture");
        const departureArea = trip?.departureArea || localStorage.getItem("safarlyDepartureArea") || trip?.departure || "";
        let departureOption = [...departureSelect.options].find(option => option.value === departureArea || option.textContent === departureArea);
        if (departureArea && !departureOption) {
            departureOption = new Option(departureArea, departureArea);
            departureSelect.add(departureOption, 0);
        }
        departureSelect.value = departureOption ? departureOption.value : "";
        document.getElementById("tripAgency").value = trip?.agency || "Self-arranged";
        document.getElementById("tripDays").value = trip?.days || 4;
        document.getElementById("tripTravelers").value = trip?.travelers || 2;
        document.getElementById("tripStatus").value = trip?.status || "planning";
        document.getElementById("tripStartDate").value = trip?.startDate || "";
        document.getElementById("tripEndDate").value = trip?.endDate || "";
        document.getElementById("tripNotes").value = trip?.notes || "";
        document.getElementById("tripModalTitle").textContent = trip ? "Edit Trip" : "Plan a new trip";
        document.getElementById("tripModalEyebrow").textContent = trip ? "UPDATE YOUR JOURNEY" : "PLAN A NEW JOURNEY";
        tripModal.classList.add("show");
        estimateTripCost();
    }

    function findTrip(id) {
        return safeGetTrips().find(trip => String(trip.id) === String(id));
    }

    function renderTripAgencies() {
        const area = (localStorage.getItem("safarlyDepartureArea") || "").trim();
        const matchingOffers = area
            ? companyOffers.filter(offer => offer.departureArea.trim().toLocaleLowerCase() === area.toLocaleLowerCase())
            : companyOffers;
        const companies = [...new Set(matchingOffers.map(offer => offer.companyName))];
        const agencySelect = document.getElementById("tripAgency");
        agencySelect.innerHTML = `<option value="Self-arranged">Self-arranged</option>` +
            companies.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");
    }

    function googleMapsUrl(stops) {
        const origin = stops[0];
        const destination = stops[stops.length - 1];
        const params = new URLSearchParams({
            api: "1",
            origin: `${origin.name}, ${origin.lat}, ${origin.lon}`,
            destination: `${destination.name}, ${destination.lat}, ${destination.lon}`,
            travelmode: "walking"
        });
        if (stops.length > 2) {
            params.set("waypoints", stops.slice(1, -1).map(stop => `${stop.name}, ${stop.lat}, ${stop.lon}`).join("|"));
        }
        return `https://www.google.com/maps/dir/?${params.toString()}`;
    }

    function openRoute(trip) {
        activeTripId = trip.id;
        const stops = routeFor(trip);
        document.getElementById("routeMapTitle").textContent = `${trip.name} route`;
        document.getElementById("routeMapSubtitle").textContent = `${stops.length ? `${stops.length} curated stops · Walking route` : "Destination overview"} · Open the same stops in Google Maps for live navigation.`;
        const alert = document.getElementById("routeMapAlert");
        if (!stops.length) {
            alert.hidden = false;
            alert.textContent = "A curated multi-stop itinerary is not available for this destination yet. Use Google Maps to explore nearby places.";
        } else {
            alert.hidden = false;
            alert.textContent = "Suggested stops are a planning guide. Opening Google Maps lets you check current paths, opening hours and travel conditions.";
        }
        document.getElementById("routeSteps").innerHTML = stops.length
            ? stops.map((stop, index) => `<div class="route-step"><span class="route-step-number">${index + 1}</span><div><strong>${escapeHtml(stop.name)}</strong><small>${escapeHtml(stop.note)}</small></div></div>`).join("")
            : `<div class="route-step"><span class="route-step-number">1</span><div><strong>${escapeHtml(trip.name)}${trip.country ? `, ${escapeHtml(trip.country)}` : ""}</strong><small>Explore this destination in Google Maps.</small></div></div>`;
        const actions = document.getElementById("routeMapActions");
        const mapsUrl = stops.length > 1
            ? googleMapsUrl(stops)
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${trip.name}, ${trip.country || ""}`)}`;
        actions.innerHTML = `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-diamond-turn-right"></i> Open route in Google Maps</a>`;
        routeModal.classList.add("show");
        routeModal.setAttribute("aria-hidden", "false");
        renderMap(stops, trip);
    }

    function renderMap(stops, trip) {
        const mapElement = document.getElementById("interactiveRouteMap");
        if (!window.L) {
            mapElement.innerHTML = `<div class="map-fallback">The interactive map is unavailable. Use the Google Maps route link below.</div>`;
            return;
        }
        if (routeMap) {
            routeMap.remove();
            routeMap = null;
        }
        routeMap = window.L.map(mapElement, { scrollWheelZoom: false });
        streetLayer = window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        });
        satelliteLayer = window.L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
            maxZoom: 19,
            attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics"
        });
        (activeLayer === "satellite" ? satelliteLayer : streetLayer).addTo(routeMap);
        document.querySelectorAll("[data-map-layer]").forEach(button => {
            button.setAttribute("aria-pressed", String(button.dataset.mapLayer === activeLayer));
        });
        if (stops.length) {
            const coordinates = stops.map(stop => [stop.lat, stop.lon]);
            window.L.polyline(coordinates, { color: "#b27c22", weight: 5, opacity: .8, dashArray: "8 7" }).addTo(routeMap);
            stops.forEach((stop, index) => {
                window.L.marker([stop.lat, stop.lon], {
                    icon: window.L.divIcon({
                        className: "route-number-marker",
                        html: `<span>${index + 1}</span>`,
                        iconSize: [30, 30],
                        iconAnchor: [15, 15]
                    })
                }).addTo(routeMap).bindPopup(`<strong>${index + 1}. ${escapeHtml(stop.name)}</strong><br>${escapeHtml(stop.note)}`);
            });
            routeMap.fitBounds(coordinates, { padding: [28, 28] });
        } else {
            const known = ROUTES.flatMap(route => route.stops).find(stop => `${trip.name} ${trip.country}`.toLowerCase().includes(stop.name.toLowerCase()));
            if (known) {
                routeMap.setView([known.lat, known.lon], 12);
            } else {
                routeMap.setView([20, 0], 2);
            }
        }
        setTimeout(() => routeMap?.invalidateSize(), 100);
    }

    document.getElementById("tripForm").addEventListener("submit", event => {
        event.preventDefault();
        const tripId = document.getElementById("tripId").value;
        const existing = tripId ? findTrip(tripId) : null;
        const estimate = estimateTripCost();
        const selectedAgency = document.getElementById("tripAgency").value || "Self-arranged";
        const trip = {
            ...(existing || {}),
            id: tripId || `trip-${Date.now()}`,
            name: document.getElementById("tripName").value.trim(),
            country: document.getElementById("tripCountry").value.trim(),
            departure: document.getElementById("tripDeparture").selectedOptions[0]?.textContent.split(" (+")[0] || "",
            departureArea: document.getElementById("tripDeparture").selectedOptions[0]?.textContent.split(" (+")[0] || "",
            agency: selectedAgency,
            price: `$${estimate.total.toFixed(2)}`,
            amount: estimate.total,
            currency: "USD",
            days: estimate.days,
            travelers: estimate.travelers,
            startDate: document.getElementById("tripStartDate").value,
            endDate: document.getElementById("tripEndDate").value,
            status: document.getElementById("tripStatus").value || "planning",
            notes: document.getElementById("tripNotes").value.trim(),
            createdAt: existing?.createdAt || Date.now(),
            experiences: existing?.experiences || []
        };
        const trips = safeGetTrips();
        const index = trips.findIndex(item => String(item.id) === String(trip.id));
        if (index >= 0) trips[index] = trip;
        else trips.unshift(trip);
        saveTrips(trips);
        tripModal.classList.remove("show");
        renderTrips();
    });

    tripsGrid.addEventListener("click", event => {
        const routeButton = event.target.closest("[data-open-route]");
        if (routeButton) {
            const trip = findTrip(routeButton.dataset.openRoute);
            if (trip) openRoute(trip);
        }
        const editButton = event.target.closest("[data-edit-trip]");
        if (editButton) {
            const trip = findTrip(editButton.dataset.editTrip);
            if (trip) openNewTrip(trip);
        }
        const deleteButton = event.target.closest("[data-delete-trip]");
        if (deleteButton) {
            pendingDeleteId = deleteButton.dataset.deleteTrip;
            const trip = findTrip(pendingDeleteId);
            document.getElementById("deleteConfirmMessage").textContent = `Remove ${trip?.name || "this trip"} from your planner? This cannot be undone.`;
            document.getElementById("deleteTripModal").classList.add("show");
        }
    });

    document.getElementById("confirmDeleteBtn").addEventListener("click", () => {
        saveTrips(safeGetTrips().filter(trip => String(trip.id) !== String(pendingDeleteId)));
        document.getElementById("deleteTripModal").classList.remove("show");
        pendingDeleteId = null;
        renderTrips();
    });
    document.getElementById("openNewTripBtn").addEventListener("click", () => openNewTrip());
    document.getElementById("emptyNewTripBtn").addEventListener("click", () => openNewTrip());
    document.getElementById("cancelTripFormBtn").addEventListener("click", () => tripModal.classList.remove("show"));
    document.getElementById("closeTripModalBtn").addEventListener("click", () => tripModal.classList.remove("show"));
    document.getElementById("closeRouteMapBtn").addEventListener("click", () => {
        routeModal.classList.remove("show");
        routeModal.setAttribute("aria-hidden", "true");
    });
    document.getElementById("cancelDeleteBtn").addEventListener("click", () => document.getElementById("deleteTripModal").classList.remove("show"));
    document.getElementById("closeDeleteModalBtn").addEventListener("click", () => document.getElementById("deleteTripModal").classList.remove("show"));

    document.querySelectorAll(".modal-overlay").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                modal.classList.remove("show");
                if (modal === routeModal) routeModal.setAttribute("aria-hidden", "true");
            }
        });
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal-overlay.show").forEach(modal => modal.classList.remove("show"));
            routeModal.setAttribute("aria-hidden", "true");
        }
    });

    document.querySelectorAll("#tripDays, #tripTravelers, #budgetTransport, #budgetAccommodation, #budgetFood, #budgetActivities").forEach(input => {
        input.addEventListener("input", estimateTripCost);
        input.addEventListener("change", estimateTripCost);
    });
    document.getElementById("tripSearch")?.addEventListener("input", renderTrips);
    document.getElementById("searchInput").addEventListener("input", renderTrips);
    document.getElementById("tripSort").addEventListener("change", renderTrips);
    document.getElementById("printTripsBtn").addEventListener("click", () => window.print());
    document.getElementById("toggleBudgetDetailsBtn").addEventListener("click", event => {
        const body = document.getElementById("budgetDetailsBody");
        const expanded = event.currentTarget.getAttribute("aria-expanded") !== "true";
        event.currentTarget.setAttribute("aria-expanded", String(expanded));
        body.hidden = !expanded;
        event.currentTarget.querySelector("span").textContent = expanded ? "Hide" : "Show";
    });

    document.querySelectorAll(".mode-btn[data-target-mode]").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".mode-btn[data-target-mode]").forEach(item => item.classList.toggle("active", item === button));
            const label = button.dataset.targetMode === "per-person" ? "Budget Target / Person" : "Budget Target";
            document.getElementById("kpiBudgetModeLabel").textContent = label;
        });
    });
    document.getElementById("openBudgetLimitBtn").addEventListener("click", () => {
        document.getElementById("budgetLimitInput").value = String(Number(localStorage.getItem("travelBudgetLimit")) || 2500);
        document.getElementById("budgetLimitModal").classList.add("show");
    });
    document.getElementById("closeBudgetLimitBtn").addEventListener("click", () => document.getElementById("budgetLimitModal").classList.remove("show"));
    document.getElementById("cancelBudgetLimitBtn").addEventListener("click", () => document.getElementById("budgetLimitModal").classList.remove("show"));
    document.getElementById("budgetLimitForm").addEventListener("submit", event => {
        event.preventDefault();
        const limit = Number(document.getElementById("budgetLimitInput").value);
        if (!Number.isFinite(limit) || limit < 100) return;
        localStorage.setItem("travelBudgetLimit", String(limit));
        document.getElementById("budgetLimitModal").classList.remove("show");
        renderTrips();
    });
    document.querySelectorAll("[data-limit]").forEach(button => {
        button.addEventListener("click", () => document.getElementById("budgetLimitInput").value = button.dataset.limit);
    });

    document.querySelectorAll(".trips-toolbar [data-status]").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".trips-toolbar [data-status]").forEach(item => item.classList.toggle("active", item === button));
            const filter = button.dataset.status;
            tripsGrid.querySelectorAll(".trip-card").forEach(card => {
                const trip = findTrip(card.id.slice("trip-".length));
                card.hidden = filter !== "all" && (trip?.status || "planning") !== filter;
            });
        });
    });

    document.querySelectorAll("[data-map-layer]").forEach(button => {
        button.addEventListener("click", () => {
            activeLayer = button.dataset.mapLayer;
            document.querySelectorAll("[data-map-layer]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
            if (!routeMap || !streetLayer || !satelliteLayer) return;
            routeMap.removeLayer(activeLayer === "satellite" ? streetLayer : satelliteLayer);
            routeMap.addLayer(activeLayer === "satellite" ? satelliteLayer : streetLayer);
        });
    });

    document.getElementById("useMyLocationBtn").addEventListener("click", event => {
        const button = event.currentTarget;
        const select = document.getElementById("tripDeparture");
        if (!navigator.geolocation) {
            window.alert("Location is not supported by this browser. You can choose your departure area from the list.");
            return;
        }
        button.disabled = true;
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Finding your area…';
        navigator.geolocation.getCurrentPosition(async position => {
            try {
                const { latitude, longitude } = position.coords;
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
                if (!response.ok) throw new Error("Location lookup failed.");
                const result = await response.json();
                const address = result.address || {};
                const city = address.city || address.town || address.village || address.municipality || address.county;
                if (!city) throw new Error("Your city could not be identified.");
                const label = [city, address.country].filter(Boolean).join(", ");
                let option = [...select.options].find(item => item.value === label);
                if (!option) {
                    option = new Option(label, label);
                    select.add(option, 0);
                }
                select.value = label;
                localStorage.setItem("safarlyDepartureArea", label);
                renderTripAgencies();
                button.innerHTML = '<i class="fa-solid fa-check"></i> Location set';
            } catch (error) {
                window.alert(`${error.message} Choose your departure area manually.`);
                button.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use my current location';
            } finally {
                button.disabled = false;
            }
        }, error => {
            window.alert(error.code === error.PERMISSION_DENIED
                ? "Location permission was declined. Choose your departure area from the list instead."
                : "Your location could not be detected. Choose your departure area from the list instead.");
            button.disabled = false;
            button.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use my current location';
        }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });

    document.getElementById("themeToggle").addEventListener("click", () => {
        const dark = document.body.classList.toggle("dark-mode");
        localStorage.setItem("travelTheme", dark ? "dark" : "light");
    });
    document.getElementById("logoutBtn").addEventListener("click", () => {
        localStorage.removeItem("travelUser");
        window.location.href = "index.html";
    });
    document.getElementById("profileAvatar").addEventListener("click", () => window.location.href = "profile.html");
    document.getElementById("themeToggle").innerHTML = localStorage.getItem("travelTheme") === "dark"
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    if (localStorage.getItem("travelTheme") === "dark") document.body.classList.add("dark-mode");
    document.getElementById("profileAvatar").textContent = (() => {
        try {
            const email = localStorage.getItem("travelUser");
            const user = JSON.parse(localStorage.getItem("travelUsers") || "[]").find(item => item.email === email);
            return user?.name?.trim()?.[0]?.toUpperCase() || "T";
        } catch {
            return "T";
        }
    })();

    fetch("/api/offers").then(response => response.ok ? response.json() : Promise.reject(new Error("Could not load approved company offers.")))
        .then(data => {
            companyOffers = Array.isArray(data.offers) ? data.offers : [];
            renderTripAgencies();
        })
        .catch(() => {
            const note = document.getElementById("referenceCopy");
            if (note) note.textContent = "Company offer data is unavailable. You can still save a personal planning estimate.";
        });

    document.getElementById("tripDeparture").addEventListener("change", event => {
        const area = event.currentTarget.selectedOptions[0]?.textContent.trim();
        if (area) {
            localStorage.setItem("safarlyDepartureArea", area);
            renderTripAgencies();
        }
    });

    document.getElementById("loadSampleTripsBtn").hidden = true;
    renderTrips();
    estimateTripCost();

    const requestedTrip = decodeURIComponent(window.location.hash.slice(1));
    if (requestedTrip) {
        const card = document.getElementById(requestedTrip);
        if (card) {
            card.scrollIntoView({ behavior: "smooth", block: "center" });
            card.classList.add("trip-card-highlight");
        }
    }
})();

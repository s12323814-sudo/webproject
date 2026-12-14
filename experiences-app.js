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

    const offersGrid = document.getElementById("experiencesGrid");
    const searchInput = document.getElementById("searchInput");
    const filterButtons = document.getElementById("expFilterButtons");
    const sortSelect = document.getElementById("expSort");
    const offerModal = document.getElementById("experienceModal");
    const memoryModal = document.getElementById("communityPostModal");
    const companyModal = document.getElementById("companyOfferModal");
    const offersStatus = document.getElementById("expEmptyDescription");
    const offersEmpty = document.getElementById("expEmptyState");
    const memoryStorageKey = "travelPosts";
    let offers = [];
    let activeCategory = "all";
    let selectedOffer = null;
    let searchQuery = "";
    let activeArea = (localStorage.getItem("safarlyDepartureArea") || "").trim();

    const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
    const normalizeArea = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase();
    const offersForArea = () => activeArea
        ? offers.filter(offer => normalizeArea(offer.departureArea) === normalizeArea(activeArea))
        : offers;

    function currencyPrice(amount, currency) {
        try {
            return new Intl.NumberFormat(navigator.language || "en", {
                style: "currency",
                currency,
                maximumFractionDigits: 2
            }).format(amount);
        } catch {
            return `${Number(amount).toFixed(2)} ${currency}`;
        }
    }

    function getMemories() {
        try {
            const entries = JSON.parse(localStorage.getItem(memoryStorageKey) || "[]");
            return Array.isArray(entries) ? entries : [];
        } catch {
            return [];
        }
    }

    function setFormMessage(form, message, isError = false) {
        let output = form.querySelector("[data-form-message]");
        if (!output) {
            output = document.createElement("p");
            output.dataset.formMessage = "";
            output.setAttribute("role", "status");
            form.appendChild(output);
        }
        output.textContent = message;
        output.classList.toggle("form-message-error", isError);
    }

    function visibleOffers() {
        const query = searchQuery.trim().toLocaleLowerCase();
        return offersForArea().filter(offer => {
            const matchesCategory = activeCategory === "all" || offer.category === activeCategory;
            const text = `${offer.title} ${offer.destination} ${offer.country} ${offer.category} ${offer.companyName}`.toLocaleLowerCase();
            return matchesCategory && (!query || text.includes(query));
        }).sort((a, b) => {
            if (sortSelect.value === "duration") return a.durationHours - b.durationHours;
            if (sortSelect.value === "company") return a.companyName.localeCompare(b.companyName);
            return 0;
        });
    }

    function renderCategoryFilters() {
        const categories = [...new Set(offers.map(offer => offer.category).filter(Boolean))].sort();
        filterButtons.innerHTML = [
            `<button class="filter-btn ${activeCategory === "all" ? "active" : ""}" data-category="all" type="button">All offers</button>`,
            ...categories.map(category => `<button class="filter-btn ${activeCategory === category ? "active" : ""}" data-category="${escapeHtml(category)}" type="button">${escapeHtml(category)}</button>`)
        ].join("");
    }

    function renderOffers() {
        const filtered = visibleOffers();
        document.getElementById("heroTotalExp").textContent = String(filtered.length);
        document.getElementById("heroCompanyCount").textContent = String(new Set(filtered.map(offer => offer.companyName)).size);
        document.getElementById("expResultCount").textContent = `${filtered.length} ${filtered.length === 1 ? "OFFER" : "OFFERS"}`;
        offersEmpty.hidden = filtered.length > 0;
        offersGrid.hidden = filtered.length === 0;
        if (!filtered.length && activeArea) {
            document.getElementById("expEmptyTitle").textContent = "No offers for this departure area yet";
            offersStatus.textContent = `No reviewed offers are listed for ${activeArea}. Try another area or let a local company add its prices.`;
        } else if (!offers.length && !searchQuery) {
            document.getElementById("expEmptyTitle").textContent = "No approved offers yet";
            offersStatus.textContent = "Company offers will appear here after their details and booking links are reviewed.";
        } else {
            document.getElementById("expEmptyTitle").textContent = "No offers match your search";
            offersStatus.textContent = "Try another search or clear the category filter.";
        }

        offersGrid.innerHTML = filtered.map(offer => `
            <article class="experience-card">
                <div class="experience-card-art"><span><i class="fa-solid fa-location-dot"></i> ${escapeHtml(offer.country)}</span><i class="fa-solid fa-compass"></i></div>
                <div class="experience-card-body">
                    <p class="experience-card-category">${escapeHtml(offer.category)} · ${Number(offer.durationHours)} hours</p>
                    <h3>${escapeHtml(offer.title)}</h3>
                    <p class="experience-card-location">${escapeHtml(offer.destination)}, ${escapeHtml(offer.country)} · From ${escapeHtml(offer.departureArea)}</p>
                    <p class="experience-card-description">${escapeHtml(offer.description)}</p>
                    <div class="experience-company-row"><span><i class="fa-solid fa-building"></i> ${escapeHtml(offer.companyName)}</span><a href="${escapeHtml(offer.companyWebsite)}" target="_blank" rel="noopener noreferrer">Company site</a></div>
                    <div class="experience-card-footer">
                        <strong>${currencyPrice(offer.price, offer.currency)} <small>/ person</small></strong>
                        <button class="primary-action-btn" type="button" data-offer-details="${Number(offer.id)}">View offer</button>
                    </div>
                </div>
            </article>
        `).join("");
        syncMemoryOfferOptions();
        renderMemories();
    }

    function syncMemoryOfferOptions() {
        const select = document.getElementById("communityMemoryExperience");
        const previousValue = select.value;
        select.innerHTML = `<option value="">Share without linking an offer</option>` + offersForArea().map(offer =>
            `<option value="${Number(offer.id)}">${escapeHtml(offer.title)} · ${escapeHtml(offer.destination)}</option>`
        ).join("");
        if (offers.some(offer => String(offer.id) === previousValue)) select.value = previousValue;
    }

    function renderMemories() {
        const posts = getMemories().filter(post => post && post.visibility !== "private");
        const grid = document.getElementById("communityMemoriesGrid");
        const empty = document.getElementById("communityMemoriesEmpty");
        empty.hidden = posts.length > 0;
        document.getElementById("heroSavedExp").textContent = String(posts.length);
        grid.innerHTML = posts.map(post => {
            const associatedOffer = offers.find(offer => String(offer.id) === String(post.experienceId));
            const experienceLabel = associatedOffer
                ? `<a class="memory-experience-link" href="${escapeHtml(associatedOffer.offerUrl)}" target="_blank" rel="noopener noreferrer">From ${escapeHtml(associatedOffer.title)}</a>`
                : post.experienceTitle
                    ? `<span class="memory-experience-link">From ${escapeHtml(post.experienceTitle)}</span>`
                    : "";
            return `
                <article class="community-memory-card">
                    <img src="${escapeHtml(post.image)}" alt="Travel memory from ${escapeHtml(post.location)}" loading="lazy">
                    <div class="community-memory-copy">
                        <span class="community-memory-place"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(post.location)}</span>
                        <p>${escapeHtml(post.caption)}</p>
                        ${experienceLabel}
                        <small>${escapeHtml(post.authorName || "Safarly traveler")} · ${escapeHtml(post.date || "")}</small>
                    </div>
                </article>`;
        }).join("");
    }

    function openOfferDetails(id) {
        selectedOffer = offers.find(offer => Number(offer.id) === Number(id));
        if (!selectedOffer) return;
        document.getElementById("modalExpImg").src = "";
        document.getElementById("modalExpImg").alt = "";
        document.getElementById("modalExpCat").textContent = selectedOffer.category;
        document.getElementById("modalExpLocation").textContent = `${selectedOffer.destination}, ${selectedOffer.country}`;
        document.getElementById("modalExpTitle").textContent = selectedOffer.title;
        document.getElementById("modalExpPrice").textContent = currencyPrice(selectedOffer.price, selectedOffer.currency);
        document.getElementById("modalExpSummary").textContent = selectedOffer.description;
        document.getElementById("modalExpMeta").innerHTML = `
            <span><i class="fa-solid fa-clock"></i> ${Number(selectedOffer.durationHours)} hours</span>
            <span><i class="fa-solid fa-building"></i> ${escapeHtml(selectedOffer.companyName)}</span>
            <span><i class="fa-solid fa-tag"></i> ${currencyPrice(selectedOffer.price, selectedOffer.currency)} per person</span>`;
        const companyLink = document.getElementById("modalExpCompanyLink");
        companyLink.href = selectedOffer.companyWebsite;
        companyLink.hidden = false;
        document.getElementById("modalExpIncludes").innerHTML = `<li>${escapeHtml(selectedOffer.description)}</li><li>Book directly with ${escapeHtml(selectedOffer.companyName)}.</li>`;
        const select = document.getElementById("attachTripSelect");
        let trips = [];
        try {
            trips = JSON.parse(localStorage.getItem("travelTrips") || "[]");
        } catch {
            trips = [];
        }
        select.innerHTML = trips.map(trip => `<option value="${escapeHtml(trip.id)}">${escapeHtml(trip.name)}${trip.country ? ` · ${escapeHtml(trip.country)}` : ""}</option>`).join("");
        document.getElementById("existingTripControls").hidden = trips.length === 0;
        document.getElementById("createTripFromExpBtn").disabled = false;
        document.getElementById("experienceModal").classList.add("show");
    }

    function createTripForOffer(offer) {
        let trips;
        try {
            trips = JSON.parse(localStorage.getItem("travelTrips") || "[]");
        } catch {
            trips = [];
        }
        const trip = {
            id: `trip-${Date.now()}`,
            name: offer.destination,
            country: offer.country,
            departure: activeArea,
            departureArea: offer.departureArea,
            agency: offer.companyName,
            price: `${Number(offer.price).toFixed(2)} ${offer.currency}`,
            amount: Number(offer.price),
            currency: offer.currency,
            image: "",
            status: "planning",
            days: 1,
            travelers: 1,
            experiences: [{ offerId: offer.id, title: offer.title, companyName: offer.companyName, price: Number(offer.price), currency: offer.currency }],
            createdAt: Date.now()
        };
        trips.unshift(trip);
        localStorage.setItem("travelTrips", JSON.stringify(trips));
        return trip;
    }

    async function loadOffers() {
        offersGrid.innerHTML = `<p class="offers-loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading reviewed company offers…</p>`;
        try {
            const response = await fetch("/api/offers", { headers: { Accept: "application/json" } });
            if (!response.ok) throw new Error(`Offers could not be loaded (HTTP ${response.status}).`);
            const data = await response.json();
            offers = Array.isArray(data.offers) ? data.offers : [];
            document.getElementById("offerAreaFilter").value = activeArea;
            renderCategoryFilters();
            renderOffers();
        } catch (error) {
            offers = [];
            renderOffers();
            document.getElementById("expEmptyTitle").textContent = "Offers are temporarily unavailable";
            offersStatus.textContent = `${error.message} Start the Safarly server with npm start, then refresh this page.`;
        }
    }

    document.addEventListener("click", event => {
        const detailButton = event.target.closest("[data-offer-details]");
        if (detailButton) openOfferDetails(detailButton.dataset.offerDetails);
        if (event.target.closest("#openCommunityPostBtn")) memoryModal.classList.add("show");
        if (event.target.closest("#openCompanyOfferBtn")) companyModal.classList.add("show");
        if (event.target.closest("#closeCommunityPostBtn")) memoryModal.classList.remove("show");
        if (event.target.closest("#closeExpModalBtn")) offerModal.classList.remove("show");
        if (event.target.closest("#closeCompanyOfferBtn")) companyModal.classList.remove("show");
        if (event.target.classList.contains("modal-overlay")) event.target.classList.remove("show");
        if (event.target.closest("#createTripFromExpBtn") && selectedOffer) {
            const trip = createTripForOffer(selectedOffer);
            offerModal.classList.remove("show");
            window.location.href = `trips.html#trip-${encodeURIComponent(trip.id)}`;
        }
        if (event.target.closest("#attachToTripBtn") && selectedOffer) {
            const tripId = document.getElementById("attachTripSelect").value;
            const trips = JSON.parse(localStorage.getItem("travelTrips") || "[]");
            const trip = trips.find(item => String(item.id) === String(tripId));
            if (!trip) {
                window.alert("Choose a trip first.");
                return;
            }
            trip.experiences = Array.isArray(trip.experiences) ? trip.experiences : [];
            trip.experiences.push({
                offerId: selectedOffer.id,
                title: selectedOffer.title,
                companyName: selectedOffer.companyName,
                price: Number(selectedOffer.price),
                currency: selectedOffer.currency
            });
            localStorage.setItem("travelTrips", JSON.stringify(trips));
            offerModal.classList.remove("show");
            window.alert(`${selectedOffer.title} was added to ${trip.name}.`);
        }
    });

    filterButtons.addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;
        activeCategory = button.dataset.category;
        renderCategoryFilters();
        renderOffers();
    });

    searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        renderOffers();
    });

    sortSelect.addEventListener("change", renderOffers);
    document.getElementById("resetExpFilterBtn").addEventListener("click", () => {
        activeCategory = "all";
        searchQuery = "";
        searchInput.value = "";
        renderCategoryFilters();
        renderOffers();
    });

    function applyOfferArea(area) {
        activeArea = String(area || "").trim();
        if (activeArea) localStorage.setItem("safarlyDepartureArea", activeArea);
        else localStorage.removeItem("safarlyDepartureArea");
        document.getElementById("offerAreaFilter").value = activeArea;
        document.getElementById("offerAreaMessage").textContent = activeArea
            ? `Showing offers from ${activeArea}.`
            : "Showing offers for all departure areas.";
        activeCategory = "all";
        renderCategoryFilters();
        renderOffers();
    }

    document.getElementById("saveOfferAreaBtn").addEventListener("click", () => {
        applyOfferArea(document.getElementById("offerAreaFilter").value);
    });
    document.getElementById("offerAreaFilter").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            applyOfferArea(event.currentTarget.value);
        }
    });
    document.getElementById("useOffersLocationBtn").addEventListener("click", event => {
        const button = event.currentTarget;
        if (!navigator.geolocation) {
            document.getElementById("offerAreaMessage").textContent = "Location is unavailable. Enter your departure area manually.";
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
                if (!city) throw new Error("Could not identify your city.");
                const area = [city, address.country].filter(Boolean).join(", ");
                applyOfferArea(area);
                button.innerHTML = '<i class="fa-solid fa-check"></i> Area applied';
            } catch (error) {
                document.getElementById("offerAreaMessage").textContent = `${error.message} Enter your departure area manually.`;
                button.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use my location';
            } finally {
                button.disabled = false;
            }
        }, error => {
            document.getElementById("offerAreaMessage").textContent = error.code === error.PERMISSION_DENIED
                ? "Location permission was declined. Enter your departure area manually."
                : "Could not detect your location. Enter your departure area manually.";
            button.disabled = false;
            button.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use my location';
        }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });

    document.getElementById("communityMemoryExperience").addEventListener("change", event => {
        const offer = offers.find(item => String(item.id) === event.target.value);
        if (offer) document.getElementById("communityMemoryLocation").value = `${offer.destination}, ${offer.country}`;
    });

    document.getElementById("communityPostForm").addEventListener("submit", event => {
        event.preventDefault();
        const form = event.currentTarget;
        const file = document.getElementById("communityMemoryImage").files[0];
        if (!file || !file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
            setFormMessage(form, "Choose an image smaller than 2 MB.", true);
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => setFormMessage(form, "The photo could not be read. Please choose another one.", true);
        reader.onload = () => {
            const user = (() => {
                try {
                    const email = localStorage.getItem("travelUser");
                    return JSON.parse(localStorage.getItem("travelUsers") || "[]").find(item => item.email === email);
                } catch {
                    return null;
                }
            })();
            const offer = offers.find(item => String(item.id) === document.getElementById("communityMemoryExperience").value);
            const post = {
                id: Date.now(),
                image: reader.result,
                location: document.getElementById("communityMemoryLocation").value.trim(),
                caption: document.getElementById("communityMemoryCaption").value.trim(),
                date: new Date().toLocaleDateString(),
                authorId: user?.email || "guest@safarly.local",
                authorName: user?.name || "Safarly Traveler",
                visibility: "community",
                experienceId: offer?.id || "",
                experienceTitle: offer?.title || ""
            };
            const posts = getMemories();
            posts.unshift(post);
            try {
                localStorage.setItem(memoryStorageKey, JSON.stringify(posts));
            } catch {
                setFormMessage(form, "There is not enough browser storage for this photo. Try a smaller image.", true);
                return;
            }
            form.reset();
            memoryModal.classList.remove("show");
            renderMemories();
        };
        reader.readAsDataURL(file);
    });

    document.getElementById("companyOfferForm").addEventListener("submit", async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const submitButton = form.querySelector('button[type="submit"]');
        const payload = Object.fromEntries(new FormData(form).entries());
        payload.price = Number(payload.price);
        payload.durationHours = Number(payload.durationHours);
        payload.currency = String(payload.currency).trim().toUpperCase();
        submitButton.disabled = true;
        setFormMessage(form, "Submitting your offer for review…");
        try {
            const response = await fetch("/api/offers", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Offer submission failed.");
            form.reset();
            setFormMessage(form, result.message);
        } catch (error) {
            setFormMessage(form, `${error.message} Check the details and try again.`, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    document.getElementById("openCompanyOfferBtn").addEventListener("click", () => {
        document.getElementById("offerDepartureArea").value = activeArea;
    });

    document.getElementById("themeToggle").addEventListener("click", () => {
        const dark = document.body.classList.toggle("dark-mode");
        localStorage.setItem("travelTheme", dark ? "dark" : "light");
    });
    document.getElementById("logoutBtn").addEventListener("click", () => {
        localStorage.removeItem("travelUser");
        window.location.href = "index.html";
    });
    document.getElementById("profileAvatar").addEventListener("click", () => {
        window.location.href = "profile.html";
    });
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

    loadOffers();
})();

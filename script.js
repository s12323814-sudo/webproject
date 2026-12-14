// ==========================================
// TRAVELVIBE - MAIN JAVASCRIPT
// ==========================================

// 1. DESTINATIONS

const destinations = [
    {
        id: 1,
        name: "Santorini",
        country: "Greece",
        category: "Island Escape",
        image: "images/santorini.jpg",
        gallery: [
            "images/santorini.jpg",
            "images/santorini-2.jpg",
            "images/exp-santorini-catamaran.jpg"
        ],
        description: "Discover the beautiful white houses, blue domes and stunning sunsets of Santorini."
    },
    {
        id: 2,
        name: "Swiss Alps",
        country: "Switzerland",
        category: "Nature & Adventure",
        image: "images/swiss-alps.jpg",
        gallery: [
            "images/swiss-alps.jpg",
            "images/swiss-alps-2.jpg",
            "images/banner-featured.jpg"
        ],
        description: "Experience breathtaking mountain views and unforgettable nature adventures."
    },
    {
        id: 3,
        name: "Wadi Rum",
        country: "Jordan",
        category: "Desert Adventure",
        image: "images/wadi-rum.jpg",
        gallery: [
            "images/wadi-rum.jpg",
            "images/wadi-rum-2.jpg",
            "images/exp-dubai-safari.jpg"
        ],
        description: "Explore the magical red desert and enjoy an unforgettable camping experience."
    },
    {
        id: 4,
        name: "Venice",
        country: "Italy",
        category: "Romantic Escape",
        image: "images/venice.jpg",
        gallery: [
            "images/venice.jpg",
            "images/exp-venice-workshop.jpg",
            "images/hero-experiences.jpg"
        ],
        description: "Enjoy romantic canals, historic architecture and the beauty of Venice."
    },
    {
        id: 5,
        name: "Dubai",
        country: "UAE",
        category: "City Experience",
        image: "images/dubai.jpg",
        gallery: [
            "images/dubai.jpg",
            "images/exp-dubai-safari.jpg",
            "images/wadi-rum-2.jpg"
        ],
        description: "Discover modern architecture, luxury shopping and amazing city experiences."
    },
    {
        id: 6,
        name: "Bali",
        country: "Indonesia",
        category: "Tropical Paradise",
        image: "images/bali.jpg",
        gallery: [
            "images/bali.jpg",
            "images/exp-bali-wellness.jpg",
            "images/story-adventure.jpg"
        ],
        description: "Relax among tropical beaches, green landscapes and beautiful temples."
    },
    {
        id: 7,
        name: "Petra",
        country: "Jordan",
        category: "Historical",
        image: "images/petra.jpg",
        gallery: [
            "images/petra.jpg",
            "images/exp-petra-night.jpg",
            "images/wadi-rum.jpg"
        ],
        description: "Explore the ancient city carved into beautiful rose-colored rock."
    },
    {
        id: 8,
        name: "Maldives",
        country: "Maldives",
        category: "Beach Escape",
        image: "images/maldives.jpg",
        gallery: [
            "images/maldives.jpg",
            "images/maldives-2.jpg",
            "images/hero-experiences.jpg"
        ],
        description: "Enjoy crystal clear water and peaceful tropical island resorts."
    },
    {
        id: 9,
        name: "Paris",
        country: "France",
        category: "City & Romance",
        image: "images/paris.jpg",
        gallery: [
            "images/paris.jpg",
            "images/paris-2.jpg",
            "images/venice.jpg"
        ],
        description: "Stroll along the Seine, visit the Eiffel Tower, and enjoy charming Parisian cafés."
    },
    {
        id: 10,
        name: "Cappadocia",
        country: "Turkey",
        category: "Balloon & Valleys",
        image: "images/cappadocia.jpg",
        gallery: [
            "images/cappadocia.jpg",
            "images/cappadocia-2.jpg",
            "images/wadi-rum.jpg"
        ],
        description: "Watch sunrise hot air balloons float over fairy chimneys and stay in cozy cave hotels."
    },
    {
        id: 11,
        name: "Kyoto",
        country: "Japan",
        category: "Culture & Temples",
        image: "images/kyoto.jpg",
        gallery: [
            "images/kyoto.jpg",
            "images/kyoto-2.jpg",
            "images/hero-about.jpg"
        ],
        description: "Explore peaceful temples, red torii gates, bamboo forests, and traditional tea houses."
    },
    {
        id: 12,
        name: "Marrakech",
        country: "Morocco",
        category: "Cultural Oasis",
        image: "images/marrakech.jpg",
        gallery: [
            "images/marrakech.jpg",
            "images/marrakech-2.jpg",
            "images/exp-dubai-safari.jpg"
        ],
        description: "Wander colorful souks, relax in serene courtyard riads, and savor rich Moroccan flavors."
    }
];


// 1B. SPECIAL DISCOUNT DEALS & RICH NOTIFICATIONS

const DESTINATION_PHOTOS = [
    "assets/coast.svg", "assets/mountains.svg", "assets/desert.svg",
    "assets/city.svg", "assets/city.svg", "assets/coast.svg",
    "assets/desert.svg", "assets/coast.svg", "assets/city.svg",
    "assets/desert.svg", "assets/city.svg", "assets/desert.svg"
];
destinations.forEach((place, index) => {
    place.image = DESTINATION_PHOTOS[index];
    place.gallery = [place.image];
});

const PROMO_DEALS = [];
let companyOffers = [];

function getOffersForDestination(place) {
    const name = normalizeSearchText(place.name);
    const area = normalizeSearchText(localStorage.getItem("safarlyDepartureArea") || "");
    return companyOffers.filter(offer => {
        const destinationMatch = normalizeSearchText(offer.destination) === name ||
            (normalizeSearchText(offer.country) === normalizeSearchText(place.country) &&
                normalizeSearchText(offer.destination).includes(name));
        const areaMatch = !area || normalizeSearchText(offer.departureArea) === area;
        return destinationMatch && areaMatch;
    });
}

function formatCurrencyAmount(amount, currency) {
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

function getRichToastContainer() {
    let container = document.getElementById("tvRichToastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "tvRichToastContainer";
        container.className = "tv-rich-toast-container";
        document.body.appendChild(container);
    }
    return container;
}

function showRichToast(options) {
    const opts = typeof options === "string"
        ? { title: options, type: "info" }
        : (options || {});
    const type = opts.type || "info";
    const container = getRichToastContainer();

    const toast = document.createElement("div");
    toast.className = "tv-rich-toast type-" + type;

    const iconMap = {
        success: "fa-circle-check",
        warning: "fa-triangle-exclamation",
        danger: "fa-circle-xmark",
        info: "fa-compass"
    };

    const mediaHtml = opts.image
        ? `<div class="tv-rich-toast-thumb"><img src="${escapeHTML(opts.image)}" alt=""></div>`
        : `<div class="tv-rich-toast-icon"><i class="fa-solid ${iconMap[type] || iconMap.info}"></i></div>`;

    const eyebrowHtml = opts.eyebrow
        ? `<div class="tv-rich-toast-eyebrow"><i class="fa-solid fa-sparkles"></i> ${escapeHTML(opts.eyebrow)}</div>`
        : "";

    const subHtml = opts.subtitle
        ? `<div class="tv-rich-toast-sub">${escapeHTML(opts.subtitle)}</div>`
        : "";

    const ctaHtml = opts.ctaHref && opts.ctaLabel
        ? `<a href="${escapeHTML(opts.ctaHref)}" class="tv-rich-toast-cta">${escapeHTML(opts.ctaLabel)} <i class="fa-solid fa-arrow-right"></i></a>`
        : "";

    toast.innerHTML = `
        ${mediaHtml}
        <div class="tv-rich-toast-body">
            ${eyebrowHtml}
            <div class="tv-rich-toast-title">${escapeHTML(opts.title || "Safarly")}</div>
            ${subHtml}
            ${ctaHtml}
        </div>
        <button type="button" class="tv-rich-toast-close" aria-label="Dismiss notification">
            <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="tv-rich-toast-bar"></div>
    `;

    const dismiss = () => {
        toast.classList.remove("show");
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 280);
    };

    toast.querySelector(".tv-rich-toast-close").addEventListener("click", dismiss);
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));

    const duration = opts.duration || 4600;
    setTimeout(dismiss, duration);
}

// 2. ACCOUNT STORAGE

function getUsers() {
    return JSON.parse(localStorage.getItem("travelUsers") || "[]");
}

function saveUsers(users) {
    localStorage.setItem("travelUsers", JSON.stringify(users));
}

function getCurrentUser() {
    let email = localStorage.getItem("travelUser");
    const users = getUsers();
    let changed = false;
    users.forEach(u => {
        if (u && u.email === "demo@travelvibe.app") {
            u.email = "demo@safarly.app";
            changed = true;
        }
        if (u && u.name === "TravelVibe Guest") {
            u.name = "Safarly Guest";
            changed = true;
        }
    });
    if (changed) saveUsers(users);
    if (email === "demo@travelvibe.app") {
        email = "demo@safarly.app";
        localStorage.setItem("travelUser", email);
    }
    return users.find(user => user.email === email) || null;
}


// 3. AUTHENTICATION SCREEN

function showAuthForm(type) {

    const forms = {
        login: document.getElementById("loginForm"),
        signup: document.getElementById("signupForm"),
        forgot: document.getElementById("forgotForm")
    };

    Object.values(forms).forEach(form => {
        form.hidden = true;
    });

    forms[type].hidden = false;

    const titles = {
        login: ["Welcome back.", "Sign in to continue your journey."],
        signup: ["Create your account.", "Join our travel community."],
        forgot: ["Reset your password.", "Let's help you get back to your journey."]
    };

    document.getElementById("authTitle").textContent = titles[type][0];
    document.getElementById("authSubtitle").textContent = titles[type][1];

    document.querySelectorAll(".auth-tab-btn[data-auth-tab]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.authTab === type);
    });
}

// 3B. FULL-SCREEN AUTH INTERACTIONS (SLOW AUTO CROSSFADE, EYE TOGGLE, STRENGTH METER, DEMO LOGIN)
(function initAuthEnhancements() {
    const AUTH_SCENES = [
        "assets/mountains.svg",
        "assets/coast.svg",
        "assets/mountains.svg",
        "assets/desert.svg",
        "assets/coast.svg",
        "assets/city.svg"
    ];

    // Preload scenic backgrounds for completely smooth transitions
    AUTH_SCENES.forEach(src => {
        const pre = new Image();
        pre.src = src;
    });

    const layerA = document.getElementById("loginBgLayerA");
    const layerB = document.getElementById("loginBgLayerB");
    if (layerA && layerB) {
        let sceneIdx = 0;
        let showingA = true;
        layerA.style.backgroundImage = `url('${AUTH_SCENES[0]}')`;
        layerA.classList.add("active");

        setInterval(() => {
            const loginScreen = document.getElementById("loginScreen");
            if (loginScreen && loginScreen.style.display === "none") return;

            sceneIdx = (sceneIdx + 1) % AUTH_SCENES.length;
            const nextLayer = showingA ? layerB : layerA;
            const prevLayer = showingA ? layerA : layerB;

            nextLayer.style.backgroundImage = `url('${AUTH_SCENES[sceneIdx]}')`;
            nextLayer.classList.add("active");
            prevLayer.classList.remove("active");
            showingA = !showingA;
        }, 7500);
    }

    // Show / Hide Password Eye Toggles
    document.querySelectorAll(".pw-toggle-btn[data-toggle-pw]").forEach(btn => {
        btn.addEventListener("click", function() {
            const input = document.getElementById(this.dataset.togglePw);
            if (!input) return;
            const reveal = input.type === "password";
            input.type = reveal ? "text" : "password";
            this.innerHTML = reveal
                ? '<i class="fa-regular fa-eye-slash"></i>'
                : '<i class="fa-regular fa-eye"></i>';
        });
    });

    // Live Password Strength Meter on Sign Up
    const signupPw = document.getElementById("signupPassword");
    const strengthWrap = document.getElementById("pwStrengthWrap");
    const strengthFill = document.getElementById("pwStrengthFill");
    const strengthLabel = document.getElementById("pwStrengthLabel");

    if (signupPw && strengthWrap && strengthFill && strengthLabel) {
        signupPw.addEventListener("input", function() {
            const val = this.value;
            if (!val) {
                strengthWrap.hidden = true;
                return;
            }
            strengthWrap.hidden = false;
            let score = 0;
            if (val.length >= 6) score++;
            if (val.length >= 10) score++;
            if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
            if (/[^A-Za-z0-9]/.test(val)) score++;

            if (score <= 1) {
                strengthFill.style.width = "30%";
                strengthFill.style.background = "#e07a5f";
                strengthLabel.textContent = "Weak";
            } else if (score === 2) {
                strengthFill.style.width = "65%";
                strengthFill.style.background = "#f0cf95";
                strengthLabel.textContent = "Good";
            } else {
                strengthFill.style.width = "100%";
                strengthFill.style.background = "#6ed39a";
                strengthLabel.textContent = "Strong";
            }
        });
    }

    // One-Click Demo Traveler Access
    const demoBtn = document.getElementById("demoLoginBtn");
    if (demoBtn) {
        demoBtn.addEventListener("click", function() {
            const demoEmail = "demo@safarly.app";
            const users = getUsers();
            if (!users.some(u => u.email === demoEmail)) {
                users.push({ name: "Safarly Guest", email: demoEmail, password: "demo1234" });
                saveUsers(users);
            }
            localStorage.setItem("travelUser", demoEmail);
            showApp();
            showRichToast({
                eyebrow: "QUICK DEMO ACCESS",
                title: "Welcome to Safarly!",
                subtitle: "Explore destinations, budget trips, and curated experiences.",
                type: "success",
                duration: 3800
            });
        });
    }
})();


// 4. CREATE NEW ACCOUNT

document.getElementById("signupForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    if (password.length < 6) {
        showRichToast({ title: "Password Too Short", subtitle: "Password must contain at least 6 characters.", type: "warning" });
        return;
    }

    if (password !== confirm) {
        showRichToast({ title: "Passwords Don't Match", subtitle: "Please re-enter matching passwords.", type: "warning" });
        return;
    }

    const users = getUsers();

    if (users.some(user => user.email === email)) {
        showRichToast({ title: "Account Already Exists", subtitle: "This email is already registered. Please sign in.", type: "warning" });
        return;
    }

    users.push({
        name,
        email,
        password
    });

    saveUsers(users);

    showRichToast({ eyebrow: "WELCOME TO SAFARLY", title: "Account Created!", subtitle: "You can now sign in and start planning your journeys.", type: "success" });

    this.reset();

    document.getElementById("loginEmail").value = email;

    showAuthForm("login");
});


// 5. LOGIN EXISTING USER

document.getElementById("loginForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = getUsers().find(user =>
        user.email === email && user.password === password
    );

    if (!user) {
        showRichToast({ title: "Sign In Failed", subtitle: "Incorrect email or password. Please try again.", type: "danger" });
        return;
    }

    localStorage.setItem("travelUser", user.email);

    showApp();
});


// 6. FORGOT PASSWORD

document.getElementById("forgotForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("forgotEmail").value.trim().toLowerCase();
    const newPassword = document.getElementById("newPassword").value;

    if (newPassword.length < 6) {
        showRichToast({ title: "Password Too Short", subtitle: "Password must contain at least 6 characters.", type: "warning" });
        return;
    }

    const users = getUsers();
    const user = users.find(item => item.email === email);

    if (!user) {
        showRichToast({ title: "Email Not Found", subtitle: "No account found with this email address.", type: "danger" });
        return;
    }

    user.password = newPassword;

    saveUsers(users);

    showRichToast({ eyebrow: "SECURITY UPDATED", title: "Password Reset Complete", subtitle: "You can now sign in with your new password.", type: "success" });

    this.reset();
    showAuthForm("login");
});


// 7. SHOW MAIN APP

function updateHomeBadgesAndGreeting() {
    const user = getCurrentUser();
    const favCount = favorites.length + JSON.parse(localStorage.getItem("travelSavedExperiences") || "[]").length;
    const tripsCount = getTrips().length;

    const favBadge = document.getElementById("homeFavBadge");
    const tripsBadge = document.getElementById("homeTripsBadge");
    if (favBadge) {
        favBadge.textContent = favCount;
        favBadge.hidden = favCount === 0;
    }
    if (tripsBadge) {
        tripsBadge.textContent = tripsCount;
        tripsBadge.hidden = tripsCount === 0;
    }

    const days = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    const now = new Date();
    const hour = now.getHours();
    const timeGreeting = hour < 12 ? "GOOD MORNING" : hour < 18 ? "GOOD AFTERNOON" : "GOOD EVENING";
    const firstName = user && user.name ? user.name.trim().split(" ")[0].toUpperCase() : "TRAVELER";

    const eyebrow = document.getElementById("welcomeEyebrow");
    if (eyebrow) {
        eyebrow.textContent = `${days[now.getDay()]} · ${timeGreeting}, ${firstName}`;
    }

    const weatherText = document.getElementById("weatherGreeting");
    if (weatherText) {
        weatherText.textContent = tripsCount > 0
            ? `${tripsCount} ${tripsCount === 1 ? "trip" : "trips"} in your planner`
            : "Browse current offers from travel companies";
    }

    const trips = getTrips();
    const pulseTrip = document.getElementById("pulseNextTrip");
    if (pulseTrip) {
        pulseTrip.textContent = trips.length > 0
            ? `${trips[0].name} (${formatCurrencyAmount(Number(trips[0].amount) || parseTripUsdPrice(trips[0].price), trips[0].currency || "USD")}) · ${trips.length} total`
            : "No trips yet — start planning";
    }

    const pulseFav = document.getElementById("pulseFavSummary");
    if (pulseFav) {
        pulseFav.textContent = favCount > 0
            ? `${favCount} saved ${favCount === 1 ? "item" : "items"} in wishlist`
            : "Tap hearts to save places";
    }
}

function openPromoPopup() {
    const offers = document.getElementById("homeCompanyOffers");
    if (offers) offers.scrollIntoView({ behavior: "smooth", block: "start" });
}

function formatSitePrice(usdAmount) {
    if (window.SafarlyCurrency) {
        return window.SafarlyCurrency.format(usdAmount);
    }
    const num = Math.max(0, Math.round((Number(usdAmount) || 0) * 3.7));
    return "₪" + num.toLocaleString("en-US");
}

function parseTripUsdPrice(rawPrice) {
    const cleaned = String(rawPrice || "0").replace(/[^0-9.-]/g, "");
    const num = Number(cleaned);
    return Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
}

function syncStaticHomePrices() {
    document.querySelectorAll("[data-usd-price]").forEach(el => {
        const usd = Number(el.dataset.usdPrice);
        if (Number.isFinite(usd)) {
            el.textContent = formatSitePrice(usd);
        }
    });
}

function showApp() {

    const user = getCurrentUser();

    if (!user) {
        document.documentElement.classList.remove("safarly-authed");
        return;
    }

    document.documentElement.classList.add("safarly-authed");
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("mainApp").style.display = "block";

    document.getElementById("profileAvatar").textContent =
        user.name.charAt(0).toUpperCase();

    syncStaticHomePrices();
    updateHomeBadgesAndGreeting();
    renderDestinations();

}

function logout() {

    localStorage.removeItem("travelUser");
    document.documentElement.classList.remove("safarly-authed");

    document.getElementById("mainApp").style.display = "none";
    document.getElementById("loginScreen").style.display = "grid";

    showAuthForm("login");
}

document.getElementById("logoutBtn").addEventListener("click", logout);



// 8. DARK AND LIGHT MODE

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {

    document.body.classList.toggle("dark-mode", theme === "dark");

    themeToggle.innerHTML = theme === "dark"
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';

    localStorage.setItem("travelTheme", theme);
}

applyTheme(localStorage.getItem("travelTheme") || "light");

themeToggle.addEventListener("click", function() {

    const isDark = document.body.classList.contains("dark-mode");

    applyTheme(isDark ? "light" : "dark");
});


// 9. FAVORITES

let favorites = JSON.parse(
    localStorage.getItem("travelFavorites") || "[]"
);

function toggleFavorite(id) {

    let added = false;
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
        added = true;
    }

    localStorage.setItem("travelFavorites", JSON.stringify(favorites));

    const place = destinations.find(d => d.id === id);
    showRichToast({
        eyebrow: added ? "SAVED TO FAVORITES" : "REMOVED FROM FAVORITES",
        title: place ? place.name : "Destination",
        subtitle: added ? "Synced with your Favorites collection." : "Removed from your saved list.",
        image: place ? place.image : "",
        ctaLabel: added ? "View Favorites" : "",
        ctaHref: added ? "favorites.html" : "",
        type: added ? "success" : "info",
        duration: 3400
    });

    updateHomeBadgesAndGreeting();
    renderDestinations();
}


// 10. DESTINATION DISPLAY

let currentSort = "popular";
let currentVibe = "all";

const DESTINATION_VIBES = {
    1: "beach",
    2: "nature",
    3: "heritage",
    4: "city",
    5: "city",
    6: "beach",
    7: "heritage",
    8: "beach"
};

const DESTINATION_SEARCH_ALIASES = {
    1: "santorini greece island sea beach europe اليونان سانتوريني جزيره بحر اوروبا",
    2: "swiss alps switzerland mountains snow lake europe سويسرا جبال الب طبيعه اوروبا",
    3: "wadi rum jordan desert camp stars middle east الاردن وادي رم صحراء تخييم",
    4: "venice italy romantic canals europe ايطاليا فينيسيا البندقيه رومانسي اوروبا",
    5: "dubai uae emirates city luxury shopping desert الامارات دبي مدينه فاخره تسوق",
    6: "bali indonesia tropical beach wellness asia اندونيسيا بالي استوائي شاطئ استرخاء",
    7: "petra jordan heritage history wonder rose city الاردن البتراء البترا تاريخ تراث",
    8: "maldives luxury beach island resort ocean honeymoon المالديف مالديف جزيره شاطئ شهر عسل",
    9: "paris france city romance eiffel europe فرنسا باريس ايفل رومانسي اوروبا",
    10: "cappadocia turkey balloons valleys sunrise تركيا كابادوكيا كبادوكيا منطاد مناطيد",
    11: "kyoto japan culture temples cherry blossom asia اليابان كيوتو ثقافه معابد اسيا",
    12: "marrakech morocco souks desert africa المغرب مراكش اسواق ثقافه افريقيا"
};

function normalizeSearchText(str) {
    return String(str || "")
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي")
        .trim();
}

function getSearchMatches(rawQuery) {
    const q = normalizeSearchText(rawQuery);
    if (!q) return [...destinations];
    return destinations.filter(place => {
        const haystack = normalizeSearchText(
            `${place.name} ${place.country} ${place.category} ${getOffersForDestination(place).map(offer => offer.companyName).join(" ")} ${DESTINATION_SEARCH_ALIASES[place.id] || ""}`
        );
        return haystack.includes(q);
    });
}

function renderDestinations() {

    let list = getSearchMatches(document.getElementById("searchInput").value);

    if (currentVibe === "deals") {
        list = list.filter(place => getOffersForDestination(place).length > 0);
    } else if (currentVibe !== "all") {
        list = list.filter(place => DESTINATION_VIBES[place.id] === currentVibe);
    }

    if (currentSort === "popular") {
        list.sort((a, b) => getOffersForDestination(b).length - getOffersForDestination(a).length);
    }

    if (currentSort === "cost") {
        list.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (currentSort === "favorites") {
        list = list.filter(place => favorites.includes(place.id));
    }

    document.getElementById("resultCount").textContent =
        String(list.length).padStart(2, "0") + " DESTINATIONS";

    document.getElementById("emptyMessage").hidden = list.length > 0;

    document.getElementById("destinationGrid").innerHTML =
        list.map(place => {

            const liked = favorites.includes(place.id);
            const offers = getOffersForDestination(place);
            const offerPreview = offers.slice(0, 2).map(offer =>
                `<span class="destination-offer-price">${formatCurrencyAmount(offer.price, offer.currency)} <small>· ${escapeHTML(offer.companyName)}</small></span>`
            ).join("");

            return `
            <article class="destination-card">

                <div class="card-image">

                    <img src="${place.image}" alt="${place.name}">

                    <span class="country-tag">${place.country}</span>

                    <button class="favorite-btn ${liked ? "liked" : ""}"
                        onclick="toggleFavorite(${place.id})">
                        <i class="${liked ? "fa-solid" : "fa-regular"} fa-heart"></i>
                    </button>

                </div>

                <div class="card-body">

                    <p class="card-location">
                        <i class="fa-solid fa-location-dot"></i>
                        ${place.country} · ${place.category}
                    </p>

                    <h3 class="card-title">${place.name}</h3>

                    <div class="card-info">

                        <div class="info-item price">
                            <span>Reviewed company offers</span>
                            <strong>${offers.length ? `${offers.length} available` : "Not listed yet"}</strong>
                        </div>

                        <div class="info-item">
                            <span>Price per person</span>
                            <strong>${offerPreview || "No company quote yet"}</strong>
                        </div>

                    </div>

                    <div class="card-footer">

                        <span class="visits">
                            <i class="fa-solid fa-building"></i>
                            ${offers.length ? `${offers.length} reviewed offers` : "Company offers coming soon"}
                        </span>

                        <button class="details-btn"
                            onclick="showDetails(${place.id})">
                            Show details →
                        </button>

                    </div>

                </div>

            </article>
            `;

        }).join("");
}

function renderHomeCompanyOffers() {
    const container = document.getElementById("homeCompanyOffers");
    if (!container) return;
    const area = normalizeSearchText(localStorage.getItem("safarlyDepartureArea") || "");
    const visibleOffers = area
        ? companyOffers.filter(offer => normalizeSearchText(offer.departureArea) === area)
        : companyOffers;
    if (!visibleOffers.length) {
        container.innerHTML = `
            <div class="company-offers-empty">
                <i class="fa-solid fa-building"></i>
                <h3>${area ? "No reviewed offers for this area yet" : "No reviewed offers yet"}</h3>
                <p>${area ? "Try another departure area, or check back when a local company adds its prices." : "Offers appear here after a travel company submits its price and booking link and Safarly reviews the source."}</p>
                <a class="primary-action-btn" href="experiences.html">Browse company offers</a>
            </div>`;
        return;
    }
    container.innerHTML = visibleOffers.slice(0, 3).map(offer => `
        <article class="home-exp-card company-home-card">
            <div class="home-exp-media company-home-art">
                <span class="home-exp-cat">${escapeHTML(offer.category)}</span>
                <i class="fa-solid fa-location-dot"></i>
            </div>
            <div class="home-exp-body">
                <small>${escapeHTML(offer.destination)}, ${escapeHTML(offer.country)} · From ${escapeHTML(offer.departureArea)} · ${Number(offer.durationHours)} hours</small>
                <h3>${escapeHTML(offer.title)}</h3>
                <div class="home-exp-foot">
                    <strong>${formatCurrencyAmount(offer.price, offer.currency)} <span>/ person · ${escapeHTML(offer.companyName)}</span></strong>
                    <a class="home-exp-go" href="${escapeHTML(offer.offerUrl)}" target="_blank" rel="noopener noreferrer">Book with company →</a>
                </div>
            </div>
        </article>`).join("");
}

async function loadCompanyOffers() {
    const container = document.getElementById("homeCompanyOffers");
    if (!container) return;
    try {
        const response = await fetch("/api/offers", { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error("Company offers are temporarily unavailable.");
        const data = await response.json();
        companyOffers = Array.isArray(data.offers) ? data.offers : [];
        renderHomeCompanyOffers();
        renderDestinations();
    } catch (error) {
        container.innerHTML = `
            <div class="company-offers-empty" role="status">
                <i class="fa-solid fa-circle-info"></i>
                <h3>Company offers could not be loaded</h3>
                <p>${escapeHTML(error.message)} Start the Safarly server with <code>npm start</code> and refresh.</p>
            </div>`;
    }
}


// 11. FILTER BUTTONS

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(btn =>
            btn.classList.remove("active")
        );

        this.classList.add("active");

        currentSort = this.dataset.sort;

        renderDestinations();
    });
});


// 12. LIVE SEARCH & INSTANT RESULTS DROPDOWN

(function initLiveTopSearch() {
    const searchInput = document.getElementById("searchInput");
    if (!searchInput) return;

    const searchBox = searchInput.closest(".top-search");
    if (!searchBox) return;

    let dropdown = document.getElementById("topSearchDropdown");
    if (!dropdown) {
        dropdown = document.createElement("div");
        dropdown.id = "topSearchDropdown";
        dropdown.className = "top-search-dropdown";
        dropdown.setAttribute("role", "listbox");
        dropdown.hidden = true;
        searchBox.appendChild(dropdown);
    }

    function closeSearchDropdown() {
        dropdown.hidden = true;
        dropdown.classList.remove("open");
    }

    function renderSearchDropdown() {
        const raw = searchInput.value.trim();
        if (!raw) {
            closeSearchDropdown();
            return;
        }

        const matches = getSearchMatches(raw);

        if (matches.length === 0) {
            dropdown.innerHTML = `
                <div class="tsd-empty">
                    <i class="fa-solid fa-compass"></i>
                    <div>
                        <strong>No destinations found for "${escapeHTML(raw)}"</strong>
                        <span>Try searching a country or city below:</span>
                    </div>
                </div>
                <div class="tsd-quick-chips">
                    <button type="button" class="tsd-chip" data-q="Greece">Greece</button>
                    <button type="button" class="tsd-chip" data-q="Jordan">Jordan</button>
                    <button type="button" class="tsd-chip" data-q="Switzerland">Switzerland</button>
                    <button type="button" class="tsd-chip" data-q="Italy">Italy</button>
                    <button type="button" class="tsd-chip" data-q="Dubai">Dubai</button>
                    <button type="button" class="tsd-chip" data-q="Turkey">Turkey</button>
                </div>
            `;
        } else {
            const visible = matches.slice(0, 5);
            dropdown.innerHTML = `
                <div class="tsd-head">
                    <span>Matching Destinations</span>
                    <strong>${matches.length} ${matches.length === 1 ? "result" : "results"}</strong>
                </div>
                <div class="tsd-list">
                    ${visible.map(place => {
                        const offers = getOffersForDestination(place);
                        const priceLabel = offers.length
                            ? `${offers.length} reviewed ${offers.length === 1 ? "offer" : "offers"}`
                            : "No company offer listed";
                        return `
                            <button type="button" class="tsd-item" data-dest-id="${place.id}">
                                <img src="${place.image}" alt="${escapeHTML(place.name)}">
                                <div class="tsd-item-info">
                                    <strong>${escapeHTML(place.name)}</strong>
                                    <span><i class="fa-solid fa-location-dot"></i> ${escapeHTML(place.country)} · ${escapeHTML(place.category)}</span>
                                </div>
                                <div class="tsd-item-right">
                                    <strong>${priceLabel}</strong>
                                </div>
                            </button>
                        `;
                    }).join("")}
                </div>
                <button type="button" class="tsd-footer-btn" id="tsdScrollToGrid">
                    View ${matches.length === 1 ? "result" : `all ${matches.length} results`} in Destinations <i class="fa-solid fa-arrow-down"></i>
                </button>
            `;
        }

        dropdown.hidden = false;
        requestAnimationFrame(() => dropdown.classList.add("open"));
    }

    searchInput.addEventListener("input", function () {
        renderDestinations();
        renderSearchDropdown();
    });

    searchInput.addEventListener("focus", function () {
        if (searchInput.value.trim()) {
            renderSearchDropdown();
        }
    });

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            renderDestinations();
            closeSearchDropdown();
            const destSection = document.getElementById("destinations");
            if (destSection) destSection.scrollIntoView({ behavior: "smooth" });
        } else if (event.key === "Escape") {
            closeSearchDropdown();
            searchInput.blur();
        }
    });

    dropdown.addEventListener("click", function (event) {
        const item = event.target.closest(".tsd-item[data-dest-id]");
        if (item) {
            const id = Number(item.dataset.destId);
            closeSearchDropdown();
            showDetails(id);
            return;
        }

        const chip = event.target.closest(".tsd-chip[data-q]");
        if (chip) {
            searchInput.value = chip.dataset.q;
            renderDestinations();
            renderSearchDropdown();
            searchInput.focus();
            return;
        }

        if (event.target.closest("#tsdScrollToGrid")) {
            closeSearchDropdown();
            const destSection = document.getElementById("destinations");
            if (destSection) destSection.scrollIntoView({ behavior: "smooth" });
        }
    });

    document.addEventListener("click", function (event) {
        if (!searchBox.contains(event.target)) {
            closeSearchDropdown();
        }
    });
})();


// 13. DESTINATION DETAILS

let selectedDestination = null;
let selectedCompanyOffer = null;

function showDetails(id) {

    selectedDestination = destinations.find(place => place.id === id);

    if (!selectedDestination) return;

    const place = selectedDestination;

    document.getElementById("detailName").textContent = place.name;

    document.getElementById("detailDescription").textContent =
        place.description;

    const offers = getOffersForDestination(place);
    document.getElementById("detailVisits").textContent = offers.length
        ? `${offers.length} reviewed offers from travel companies`
        : "No reviewed company offer is listed for this destination yet.";

    document.getElementById("detailCountry").textContent =
        place.country;

    document.getElementById("detailsGallery").innerHTML =
        place.gallery.map((image, index) => `
            <img src="${image}" alt="${place.name} photo ${index + 1}">
        `).join("");

    const agencySelect = document.getElementById("agencySelect");

    agencySelect.innerHTML = offers.length
        ? offers.map(offer => `
            <option value="${Number(offer.id)}">
                ${escapeHTML(offer.companyName)} · ${formatCurrencyAmount(offer.price, offer.currency)}
            </option>
        `).join("")
        : `<option value="">No reviewed company offers yet</option>`;

    calculateTripPrice();

    if (window.SafarlyWeather) {
        window.SafarlyWeather.renderInto("detailWeatherCard", place.name, place.country);
    }

    document.getElementById("detailsModal").classList.add("show");
}


// 14. ESTIMATE TRIP COST

function calculateTripPrice() {

    if (!selectedDestination) return;

    const offerId = Number(document.getElementById("agencySelect").value);
    selectedCompanyOffer = getOffersForDestination(selectedDestination)
        .find(offer => Number(offer.id) === offerId) || null;
    const estimatedEl = document.getElementById("estimatedPrice");
    const planButton = document.getElementById("planTripBtn");
    const dealBanner = document.getElementById("dealAppliedBanner");
    if (dealBanner) dealBanner.hidden = true;
    if (!selectedCompanyOffer) {
        estimatedEl.textContent = "Not available";
        estimatedEl.dataset.amount = "";
        estimatedEl.dataset.currency = "";
        document.getElementById("priceExplanation").textContent =
            "This is a destination preview, not a company offer. Browse Experiences for current reviewed offers.";
        planButton.disabled = true;
        planButton.innerHTML = '<i class="fa-solid fa-building"></i> No company offer available';
        return;
    }

    estimatedEl.textContent = formatCurrencyAmount(selectedCompanyOffer.price, selectedCompanyOffer.currency);
    estimatedEl.dataset.amount = String(selectedCompanyOffer.price);
    estimatedEl.dataset.currency = selectedCompanyOffer.currency;
    document.getElementById("priceExplanation").textContent =
        `Price supplied by ${selectedCompanyOffer.companyName}: ${formatCurrencyAmount(selectedCompanyOffer.price, selectedCompanyOffer.currency)} per person. This company price is not converted or combined with estimated travel costs.`;
    planButton.disabled = false;
    planButton.innerHTML = '<i class="fa-solid fa-calendar-plus"></i> Add company offer to My Trips <i class="fa-solid fa-arrow-right"></i>';
}

document.getElementById("departureLocation")
    .addEventListener("change", function() {
        const selectedArea = this.selectedOptions[0]?.textContent.trim();
        if (selectedArea) {
            localStorage.setItem("safarlyDepartureArea", selectedArea);
            renderDestinations();
            renderHomeCompanyOffers();
        }
        calculateTripPrice();
    });

document.getElementById("agencySelect")
    .addEventListener("change", calculateTripPrice);


// 15. MY TRIPS

function getTrips() {
    return JSON.parse(localStorage.getItem("travelTrips") || "[]");
}

document.getElementById("planTripBtn").addEventListener("click", function() {

    if (!selectedDestination) return;
    if (!selectedCompanyOffer) {
        window.location.href = "experiences.html";
        return;
    }

    const departure = document.getElementById("departureLocation").value;
    const agency = selectedCompanyOffer.companyName;
    const price = formatCurrencyAmount(selectedCompanyOffer.price, selectedCompanyOffer.currency);

    const trips = getTrips();

    const newTrip = {
        id: "trip-" + Date.now(),
        name: selectedDestination.name,
        country: selectedDestination.country,
        departure,
        departureArea: localStorage.getItem("safarlyDepartureArea") || departure,
        agency,
        price,
        amount: Number(selectedCompanyOffer.price),
        currency: selectedCompanyOffer.currency,
        image: selectedDestination.image,
        experiences: [{
            offerId: selectedCompanyOffer.id,
            title: selectedCompanyOffer.title,
            companyName: selectedCompanyOffer.companyName,
            price: Number(selectedCompanyOffer.price),
            currency: selectedCompanyOffer.currency
        }],
        notes: "Company offer price. Travel to the destination is not included.",
        days: Math.max(1, Math.ceil(Number(selectedCompanyOffer.durationHours) / 24)),
        travelers: 1,
        status: "planning",
        createdAt: Date.now()
    };

    trips.unshift(newTrip);

    localStorage.setItem("travelTrips", JSON.stringify(trips));

    closeModal("detailsModal");

    updateProfile();
    updateHomeBadgesAndGreeting();

    showRichToast({
        eyebrow: "COMPANY OFFER ADDED",
        title: `${selectedDestination.name}, ${selectedDestination.country}`,
        subtitle: `${price} / person · ${agency} · Departure from ${departure}`,
        image: selectedDestination.image,
        ctaLabel: "View in My Trips",
        ctaHref: "trips.html",
        type: "success",
        duration: 5200
    });
});


// 16. PROFILE

function openProfile() {

    const user = getCurrentUser();

    if (!user) return;

    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileEmail").textContent = user.email;

    document.getElementById("profilePhoto").textContent =
        user.name.charAt(0).toUpperCase();

    updateProfile();

    document.getElementById("profileModal").classList.add("show");
}

document.getElementById("profileAvatar")
    .addEventListener("click", openProfile);

document.getElementById("profileLink")
    .addEventListener("click", function(event) {
        event.preventDefault();
        openProfile();
    });


// 17. PROFILE COUNTERS

function updateProfile() {

    const user = getCurrentUser();
    const posts = JSON.parse(localStorage.getItem("travelPosts") || "[]").filter(post =>
        !post.authorId || (user && post.authorId === user.email)
    );
    const trips = getTrips();

    document.getElementById("postCount").textContent = posts.length;

    document.getElementById("favoriteCount").textContent =
        favorites.length;

    document.getElementById("tripCount").textContent =
        trips.length;

    const countryCountEl = document.getElementById("countryCount");
    if (countryCountEl) {
        countryCountEl.textContent =
            new Set(posts.map(post => String(post.location || "").trim()).filter(Boolean)).size;
    }

    renderMemories();
}


// 18. CREATE TRAVEL MEMORY

function openPostModal() {
    document.getElementById("postModal").classList.add("show");
}

document.getElementById("postForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const file = document.getElementById("memoryImage").files[0];

    const location = document.getElementById("memoryLocation").value.trim();

    const caption = document.getElementById("memoryCaption").value.trim();

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showRichToast({ title: "Invalid File", subtitle: "Please select an image file.", type: "warning" });
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showRichToast({ title: "Image Too Large", subtitle: "Please choose an image smaller than 2 MB.", type: "warning" });
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {

        const posts = JSON.parse(
            localStorage.getItem("travelPosts") || "[]"
        );

        const activeUser = getCurrentUser();
        const authorName = activeUser && activeUser.name ? activeUser.name : "Safarly Traveler";

        posts.unshift({
            id: Date.now(),
            image: reader.result,
            location,
            caption,
            date: new Date().toLocaleDateString(),
            authorId: activeUser && activeUser.email ? activeUser.email : "guest@safarly.local",
            authorName,
            authorInitial: authorName.charAt(0).toUpperCase(),
            visibility: "community"
        });

        try {
            localStorage.setItem("travelPosts", JSON.stringify(posts));
        } catch (error) {
            showRichToast({ title: "Storage Almost Full", subtitle: "Try using a smaller photo or remove old memories.", type: "danger" });
            return;
        }

        document.getElementById("postForm").reset();

        closeModal("postModal");

        updateProfile();

        document.getElementById("profileModal").classList.add("show");

        showRichToast({
            eyebrow: "MEMORY PUBLISHED",
            title: location,
            subtitle: "Your travel memory has been added to your profile!",
            image: reader.result,
            type: "success"
        });
    };

    reader.readAsDataURL(file);
});


// 19. DISPLAY MEMORIES


function renderMemories() {

    const user = getCurrentUser();
    const posts = JSON.parse(
        localStorage.getItem("travelPosts") || "[]"
    ).filter(post => !post.authorId || (user && post.authorId === user.email));

    const grid = document.getElementById("memoryGrid");

    if (posts.length === 0) {
        grid.innerHTML = `
            <p class="muted">
                No memories yet. Share your first travel experience!
            </p>
        `;
        return;
    }

    grid.innerHTML = posts.map(post => `
        <div class="memory-card">

            <img src="${post.image}" alt="Travel memory">

            <div class="memory-info">
                <strong>${escapeHTML(post.location)}</strong>
                <div>${escapeHTML(post.caption)}</div>
                <small>${escapeHTML(post.date)}</small>

                <button
    class="delete-post-btn"
    onclick="deletePost(${post.id})">
    <i class="fa-regular fa-trash-can"></i>
    Delete
</button>
            </div>

        </div>
    `).join("");
}

// 20. BASIC TEXT ESCAPING FOR USER CONTENT

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// 21. MODAL CONTROLS

function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

document.querySelectorAll(".modal-overlay").forEach(modal => {

    modal.addEventListener("click", function(event) {

        if (event.target === this) {
            this.classList.remove("show");
        }

    });

});


// 22. SIDEBAR NAVIGATION

document.querySelectorAll(".side-link[data-section]").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        document.querySelectorAll(".side-link").forEach(item =>
            item.classList.remove("active")
        );

        this.classList.add("active");

        const section = this.dataset.section;

        currentSort = section === "favorites" ? "favorites" : "popular";

        document.querySelectorAll(".filter-btn").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.sort === currentSort
            );
        });

        if (section === "home" || section === "explore") {
            document.getElementById("searchInput").value = "";
        }

        renderDestinations();

        document.getElementById("destinations").scrollIntoView({
            behavior: "smooth"
        });
    });
});


// 23. MOBILE NAVIGATION

document.querySelectorAll(".mobile-nav [data-section]").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const section = this.dataset.section;

        currentSort = section === "favorites" ? "favorites" : "popular";

        document.querySelectorAll(".filter-btn").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.sort === currentSort
            );
        });

        renderDestinations();

        document.getElementById("destinations").scrollIntoView({
            behavior: "smooth"
        });
    });
});

const mobileProfileBtn = document.getElementById("mobileProfile");
if (mobileProfileBtn) {
    mobileProfileBtn.addEventListener("click", function(event) {
        event.preventDefault();
        openProfile();
    });
}

function deletePost(postId) {

    if (!confirm("Are you sure you want to delete this photo?")) {
        return;
    }

    let posts = JSON.parse(
        localStorage.getItem("travelPosts") || "[]"
    );

    const user = getCurrentUser();
    posts = posts.filter(post => post.id !== postId || (post.authorId && user && post.authorId !== user.email));

    localStorage.setItem("travelPosts", JSON.stringify(posts));

    renderMemories();
    updateProfile();

    showRichToast({
        eyebrow: "MEMORY REMOVED",
        title: "Photo Deleted",
        subtitle: "Your travel memory was removed from your profile.",
        type: "info"
    });
}


// 24. PROMO DISCOUNT BANNER + LIVE COUNTDOWN

let activeDealIdx = 0;

function renderPromoDeal(idx) {
    const deal = PROMO_DEALS[idx];
    if (!deal) return;
    activeDealIdx = idx;

    const place = destinations.find(d => d.id === deal.destinationId);
    if (!place) return;

    const salePrice = getDiscountedBasePrice(place);
    const saveAmt = place.price - salePrice;

    const badgeEl = document.getElementById("promoBadge");
    const saveEl = document.getElementById("promoSavePill");
    const headingEl = document.getElementById("promoHeading");
    const descEl = document.getElementById("promoDesc");
    const oldEl = document.getElementById("promoOldPrice");
    const newEl = document.getElementById("promoNewPrice");
    const codeEl = document.getElementById("promoCodeText");
    const imgEl = document.getElementById("promoImage");
    const ribbonEl = document.getElementById("promoRibbonPct");

    if (badgeEl) badgeEl.innerHTML = `<i class="fa-solid fa-bolt"></i> ${deal.badge}`;
    if (saveEl) saveEl.textContent = `Save ${formatSitePrice(saveAmt)} / person`;
    if (headingEl) headingEl.innerHTML = `${deal.headingPrefix} <span>${place.name}</span>`;
    if (descEl) descEl.textContent = deal.description;
    if (oldEl) oldEl.textContent = formatSitePrice(place.price);
    if (newEl) newEl.textContent = formatSitePrice(salePrice);
    if (codeEl) codeEl.textContent = deal.code;
    if (imgEl) {
        imgEl.src = deal.image;
        imgEl.alt = `${place.name} discount offer`;
    }
    if (ribbonEl) ribbonEl.textContent = `-${deal.discountPercent}%`;

    document.querySelectorAll(".promo-dot-btn").forEach(btn => {
        btn.classList.toggle("active", Number(btn.dataset.dealIdx) === idx);
    });
}

(function initPromoPopup() {
    const promoModal = document.getElementById("promoDealModal");
    if (!promoModal || !PROMO_DEALS.length) return;

    renderPromoDeal(0);

    const closeBtn = document.getElementById("closePromoModalBtn");
    if (closeBtn) {
        closeBtn.addEventListener("click", function() {
            closeModal("promoDealModal");
        });
    }

    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape" && promoModal.classList.contains("show")) {
            closeModal("promoDealModal");
        }
    });

    document.querySelectorAll(".promo-dot-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            renderPromoDeal(Number(this.dataset.dealIdx));
        });
    });

    const claimBtn = document.getElementById("promoClaimBtn");
    if (claimBtn) {
        claimBtn.addEventListener("click", function() {
            const deal = PROMO_DEALS[activeDealIdx];
            closeModal("promoDealModal");
            if (deal) showDetails(deal.destinationId);
        });
    }

    const codeBtn = document.getElementById("promoCodeBtn");
    if (codeBtn) {
        codeBtn.addEventListener("click", function() {
            const deal = PROMO_DEALS[activeDealIdx];
            if (!deal) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(deal.code).catch(() => {});
            }
            showRichToast({
                eyebrow: "PROMO CODE COPIED",
                title: deal.code,
                subtitle: `${deal.discountPercent}% discount is automatically applied when planning this trip!`,
                type: "success",
                duration: 3600
            });
        });
    }

    // Also allow reopening the offer anytime by clicking the weather/deal tag
    const weatherTag = document.querySelector(".weather-tag");
    if (weatherTag) {
        weatherTag.style.cursor = "pointer";
        weatherTag.title = "View Flash Deal Offer";
        weatherTag.addEventListener("click", openPromoPopup);
    }

    // Live ticking countdown (2 days, 14 hours remaining rolling window)
    const endTime = Date.now() + ((2 * 24 * 60 + 14 * 60 + 38) * 60 * 1000);
    function tickCountdown() {
        const diff = Math.max(0, endTime - Date.now());
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        const s = Math.floor((diff / 1000) % 60);

        const dEl = document.getElementById("cdDays");
        const hEl = document.getElementById("cdHours");
        const mEl = document.getElementById("cdMins");
        const sEl = document.getElementById("cdSecs");
        if (dEl) dEl.textContent = String(d).padStart(2, "0");
        if (hEl) hEl.textContent = String(h).padStart(2, "0");
        if (mEl) mEl.textContent = String(m).padStart(2, "0");
        if (sEl) sEl.textContent = String(s).padStart(2, "0");
    }
    tickCountdown();
    setInterval(tickCountdown, 1000);
})();


// 25. INTERACTIVE STORY VIEWER

const STORY_ITEMS = [
    {
        destId: 1,
        tag: "GREECE · ISLAND ROUTE IDEA",
        title: "Santorini Sunsets",
        caption: "Whitewashed cliffside alleys, sapphire domes, and unforgettable golden hour views over the caldera.",
        image: destinations[0].image
    },
    {
        destId: 4,
        tag: "ITALY · ROMANTIC ESCAPE",
        title: "Venice Canals",
        caption: "Drift along historic waterways lined with pastel palazzos and intimate hidden artisan workshops.",
        image: destinations[3].image
    },
    {
        destId: 5,
        tag: "UAE · CITY LUXURY",
        title: "Dubai Twilight",
        caption: "From golden dunes falconry at dusk to sparkling marina skylines under evening lights.",
        image: destinations[4].image
    },
    {
        destId: 2,
        tag: "SWITZERLAND · NATURE",
        title: "Swiss Alps Peaks",
        caption: "Turquoise glacial lakes reflecting snow-dusted summits and scenic panoramic cableway trails.",
        image: destinations[1].image
    },
    {
        destId: 3,
        tag: "JORDAN · DESERT ROUTE IDEA",
        title: "Wadi Rum Stargazing",
        caption: "Towering rose sandstone cliffs, crimson desert trails, and serene Bedouin nights under the Milky Way.",
        image: destinations[2].image
    }
];

let currentStoryIdx = 0;

function renderStorySlide(idx) {
    currentStoryIdx = (idx + STORY_ITEMS.length) % STORY_ITEMS.length;
    const item = STORY_ITEMS[currentStoryIdx];

    document.getElementById("storyImage").src = item.image;
    document.getElementById("storyTag").innerHTML = `<i class="fa-solid fa-location-dot"></i> ${item.tag}`;
    document.getElementById("storyTitle").textContent = item.title;
    document.getElementById("storyCaption").textContent = item.caption;

    document.getElementById("storyProgressBars").innerHTML = STORY_ITEMS.map((_, i) => {
        const cls = i < currentStoryIdx ? "done" : i === currentStoryIdx ? "active" : "";
        return `<div class="story-bar ${cls}"></div>`;
    }).join("");
}

function openStoryViewer(idx) {
    renderStorySlide(idx);
    document.getElementById("storyModal").classList.add("show");
}

document.querySelectorAll(".story[data-story]").forEach(el => {
    const activate = () => {
        const val = el.dataset.story;
        if (val === "random") {
            const pick = destinations[Math.floor(Math.random() * destinations.length)];
            showDetails(pick.id);
            showRichToast({
                eyebrow: "SURPRISE DESTINATION",
                title: `How about ${pick.name}?`,
                subtitle: `Browse current company offers or save ${pick.name} to your trip list.`,
                image: pick.image,
                type: "info",
                duration: 3200
            });
        } else {
            openStoryViewer(Number(val));
        }
    };
    el.addEventListener("click", activate);
    el.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
        }
    });
});

const storyPrevBtn = document.getElementById("storyPrevBtn");
const storyNextBtn = document.getElementById("storyNextBtn");
const storyExploreBtn = document.getElementById("storyExploreBtn");

if (storyPrevBtn) storyPrevBtn.addEventListener("click", () => renderStorySlide(currentStoryIdx - 1));
if (storyNextBtn) storyNextBtn.addEventListener("click", () => renderStorySlide(currentStoryIdx + 1));
if (storyExploreBtn) {
    storyExploreBtn.addEventListener("click", () => {
        const item = STORY_ITEMS[currentStoryIdx];
        closeModal("storyModal");
        if (item) showDetails(item.destId);
    });
}


// 26. NOTIFICATION BELL POPOVER

(function initNotificationsPopover() {
    const btn = document.getElementById("notificationsBtn");
    const popover = document.getElementById("notifPopover");
    const listEl = document.getElementById("notifList");
    const dot = document.getElementById("notifDot");
    if (!btn || !popover || !listEl) return;

    function populateNotifs() {
        const trips = getTrips();
        const favCount = favorites.length;
        listEl.innerHTML = `
            <div class="notif-item">
                <i class="fa-regular fa-calendar"></i>
                <div>
                    <strong>Your Trip Planner (${trips.length})</strong>
                    ${trips.length > 0
                        ? `Latest trip: ${escapeHTML(trips[0].name)} (${escapeHTML(trips[0].price)}). <a href="trips.html" style="text-decoration:underline;font-weight:700;">Open My Trips</a>`
                        : `No trips planned yet. <a href="trips.html" style="text-decoration:underline;font-weight:700;">Start planning</a>`}
                </div>
            </div>
            <div class="notif-item">
                <i class="fa-solid fa-heart"></i>
                <div>
                    <strong>Saved Favorites (${favCount})</strong>
                    <a href="favorites.html" style="text-decoration:underline;font-weight:700;">View your wishlist</a>
                </div>
            </div>
        `;
    }

    btn.addEventListener("click", function(event) {
        event.stopPropagation();
        populateNotifs();
        popover.hidden = !popover.hidden;
        if (dot) dot.style.display = "none";
    });

    document.addEventListener("click", function(event) {
        if (!popover.hidden && !popover.contains(event.target) && event.target !== btn) {
            popover.hidden = true;
        }
    });
})();


// 27. FEATURED SPOTLIGHT SLIDER, VIBE FILTERS, NEWSLETTER & SCROLL-TO-TOP

(function initHomeUpgrades() {
    // 1. Vibe Category Pills
    document.querySelectorAll(".vibe-pill[data-vibe]").forEach(pill => {
        pill.addEventListener("click", function() {
            document.querySelectorAll(".vibe-pill[data-vibe]").forEach(p => p.classList.remove("active"));
            this.classList.add("active");
            currentVibe = this.dataset.vibe;
            renderDestinations();
        });
    });

    // 2. Pulse Bar Deal Button -> Opens compact Flash Deal popup anytime
    const pulseDealBtn = document.getElementById("pulseDealBtn");
    if (pulseDealBtn) {
        pulseDealBtn.addEventListener("click", openPromoPopup);
    }

    // 3. Interactive Featured Destination Spotlight Slider
    const FEATURED_SLIDES = [
        {
            destId: 2,
            label: "FEATURED DESTINATION · SWITZERLAND",
            rating: "ALPINE ROUTE IDEA",
            title: "Escape into<br>the <span class=\"featured-title-accent\">extraordinary.</span>",
            desc: "Snow-dusted peaks, emerald lakes, and unforgettable alpine trails curated for serene adventure.",
            image: destinations[1].image
        },
        {
            destId: 1,
            label: "ISLAND ROUTE IDEA · GREECE",
            rating: "ISLAND ROUTE IDEA",
            title: "Golden sunsets<br>over <span class=\"featured-title-accent\">Santorini.</span>",
            desc: "Whitewashed cliffside lanes, blue domes, and Mediterranean views along the caldera.",
            image: destinations[0].image
        },
        {
            destId: 8,
            label: "LUXURY BEACH ESCAPE · MALDIVES",
            rating: "BEACH ROUTE IDEA",
            title: "Drift above<br><span class=\"featured-title-accent\">turquoise</span> waters.",
            desc: "Wake up in serene overwater sanctuaries surrounded by coral reefs and endless golden horizons.",
            image: destinations[7].image
        }
    ];

    let featuredIdx = 0;
    const fImg = document.getElementById("featuredHeroImg");
    const fLabel = document.getElementById("featuredHeroLabel");
    const fRating = document.getElementById("featuredHeroRating");
    const fTitle = document.getElementById("featuredHeroTitle");
    const fDesc = document.getElementById("featuredHeroDesc");
    const fPrimaryBtn = document.getElementById("featuredHeroPrimaryBtn");

    function renderFeaturedSlide(idx) {
        featuredIdx = (idx + FEATURED_SLIDES.length) % FEATURED_SLIDES.length;
        const slide = FEATURED_SLIDES[featuredIdx];
        if (!slide || !fImg) return;

        fImg.style.opacity = "0.25";
        setTimeout(() => {
            fImg.src = slide.image;
            fImg.alt = slide.label;
            fImg.style.opacity = "1";
        }, 160);

        if (fLabel) fLabel.textContent = slide.label;
        if (fRating) fRating.textContent = slide.rating;
        if (fTitle) fTitle.innerHTML = slide.title;
        if (fDesc) fDesc.textContent = slide.desc;

        document.querySelectorAll(".f-dot[data-slide]").forEach(dot => {
            dot.classList.toggle("active", Number(dot.dataset.slide) === featuredIdx);
        });
    }

    if (fImg) {
        document.querySelectorAll(".f-dot[data-slide]").forEach(dot => {
            dot.addEventListener("click", function() {
                renderFeaturedSlide(Number(this.dataset.slide));
            });
        });

        const prevBtn = document.getElementById("featuredPrevBtn");
        const nextBtn = document.getElementById("featuredNextBtn");
        if (prevBtn) prevBtn.addEventListener("click", () => renderFeaturedSlide(featuredIdx - 1));
        if (nextBtn) nextBtn.addEventListener("click", () => renderFeaturedSlide(featuredIdx + 1));

        if (fPrimaryBtn) {
            fPrimaryBtn.addEventListener("click", () => {
                const slide = FEATURED_SLIDES[featuredIdx];
                if (slide) showDetails(slide.destId);
            });
        }

        setInterval(() => {
            const app = document.getElementById("mainApp");
            if (app && app.style.display !== "none") {
                renderFeaturedSlide(featuredIdx + 1);
            }
        }, 7000);
    }

    // 4. Editorial Newsletter Subscribe (LocalStorage)
    const newsletterForm = document.getElementById("homeNewsletterForm");
    if (newsletterForm) {
        newsletterForm.addEventListener("submit", function(event) {
            event.preventDefault();
            const input = document.getElementById("newsletterEmail");
            const email = (input.value || "").trim().toLowerCase();
            if (!email || !email.includes("@")) return;

            const subs = JSON.parse(localStorage.getItem("travelNewsletterSubs") || "[]");
            if (!subs.includes(email)) {
                subs.push(email);
                localStorage.setItem("travelNewsletterSubs", JSON.stringify(subs));
            }
            newsletterForm.reset();
            showRichToast({
                eyebrow: "WEEKLY DISPATCH",
                title: "You're Subscribed!",
                subtitle: `${email} will receive travel inspiration and site updates.`,
                type: "success"
            });
        });
    }

    // 5. Smooth Scroll-to-Top Button
    const scrollTopBtn = document.getElementById("scrollTopBtn");
    if (scrollTopBtn) {
        window.addEventListener("scroll", () => {
            scrollTopBtn.classList.toggle("show", window.scrollY > 420);
        }, { passive: true });

        scrollTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
})();

const useHomeLocationBtn = document.getElementById("useHomeLocationBtn");
if (useHomeLocationBtn) {
    useHomeLocationBtn.addEventListener("click", function() {
        if (!navigator.geolocation) {
            showRichToast({ title: "Location is unavailable", subtitle: "Choose your departure area from the list instead.", type: "warning" });
            return;
        }
        const button = this;
        button.disabled = true;
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Finding your area…';
        navigator.geolocation.getCurrentPosition(async position => {
            try {
                const { latitude, longitude } = position.coords;
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
                if (!response.ok) throw new Error("Could not look up your location.");
                const result = await response.json();
                const address = result.address || {};
                const city = address.city || address.town || address.village || address.municipality || address.county;
                if (!city) throw new Error("Could not identify your city.");
                const label = [city, address.country].filter(Boolean).join(", ");
                const select = document.getElementById("departureLocation");
                let option = [...select.options].find(item => item.value === label);
                if (!option) {
                    option = new Option(label, label);
                    select.add(option, 0);
                }
                select.value = label;
                localStorage.setItem("safarlyDepartureArea", label);
                renderDestinations();
                renderHomeCompanyOffers();
                calculateTripPrice();
                button.innerHTML = '<i class="fa-solid fa-check"></i> Location set';
            } catch (error) {
                showRichToast({ title: "Location lookup failed", subtitle: `${error.message} Choose your departure area manually.`, type: "warning" });
                button.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use my current location';
            } finally {
                button.disabled = false;
            }
        }, error => {
            const message = error.code === error.PERMISSION_DENIED
                ? "Location permission was declined. Choose your departure area manually."
                : "Could not detect your location. Choose your departure area manually.";
            showRichToast({ title: "Location unavailable", subtitle: message, type: "warning" });
            button.disabled = false;
            button.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use my current location';
        }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });
}

loadCompanyOffers();

// Restore session
if (localStorage.getItem("travelUser")) {
    showApp();
    if (window.location.hash === "#profile") {
        openProfile();
    }
}

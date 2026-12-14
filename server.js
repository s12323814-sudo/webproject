"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const database = new DatabaseSync(process.env.DATABASE_PATH || path.join(ROOT, "safarly.sqlite"));

database.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS offers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_name TEXT NOT NULL,
        company_website TEXT NOT NULL,
        title TEXT NOT NULL,
        destination TEXT NOT NULL,
        country TEXT NOT NULL,
        departure_area TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL,
        price REAL NOT NULL CHECK (price > 0),
        currency TEXT NOT NULL,
        duration_hours REAL NOT NULL CHECK (duration_hours > 0),
        description TEXT NOT NULL,
        offer_url TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending'
            CHECK (status IN ('pending', 'approved', 'rejected')),
        submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TEXT
    );
    CREATE INDEX IF NOT EXISTS offers_status_destination
        ON offers(status, destination);
`);

const offerColumns = database.prepare("PRAGMA table_info(offers)").all();
if (!offerColumns.some(column => column.name === "departure_area")) {
    database.exec("ALTER TABLE offers ADD COLUMN departure_area TEXT NOT NULL DEFAULT ''");
}

const publicOfferFields = `
    id,
    company_name AS companyName,
    company_website AS companyWebsite,
    title,
    destination,
    country,
    departure_area AS departureArea,
    category,
    price,
    currency,
    duration_hours AS durationHours,
    description,
    offer_url AS offerUrl,
    submitted_at AS submittedAt,
    reviewed_at AS reviewedAt
`;

const contentTypes = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp"
};

function sendJson(response, status, payload) {
    response.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
    });
    response.end(JSON.stringify(payload));
}

function readJson(request) {
    return new Promise((resolve, reject) => {
        let body = "";
        request.on("data", chunk => {
            body += chunk;
            if (body.length > 32_768) {
                reject(Object.assign(new Error("Request body is too large."), { status: 413 }));
                request.destroy();
            }
        });
        request.on("end", () => {
            try {
                resolve(JSON.parse(body || "{}"));
            } catch {
                reject(Object.assign(new Error("Send a valid JSON request body."), { status: 400 }));
            }
        });
        request.on("error", reject);
    });
}

function text(value, field, maxLength) {
    if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
        throw Object.assign(new Error(`${field} is required and must be at most ${maxLength} characters.`), { status: 400 });
    }
    return value.trim();
}

function httpsUrl(value, field) {
    let url;
    try {
        url = new URL(text(value, field, 500));
    } catch (error) {
        if (error.status) throw error;
        throw Object.assign(new Error(`${field} must be a valid HTTPS link.`), { status: 400 });
    }
    if (url.protocol !== "https:") {
        throw Object.assign(new Error(`${field} must be a valid HTTPS link.`), { status: 400 });
    }
    return url.toString();
}

function validateOffer(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw Object.assign(new Error("Send the offer details as a JSON object."), { status: 400 });
    }
    const price = Number(body.price);
    const durationHours = Number(body.durationHours);
    const currency = text(body.currency, "Currency", 3).toUpperCase();
    if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) {
        throw Object.assign(new Error("Price must be a number greater than zero."), { status: 400 });
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
        throw Object.assign(new Error("Currency must be a three-letter currency code, for example JOD or ILS."), { status: 400 });
    }
    if (!Number.isFinite(durationHours) || durationHours <= 0 || durationHours > 168) {
        throw Object.assign(new Error("Duration must be between 0 and 168 hours."), { status: 400 });
    }
    return {
        companyName: text(body.companyName, "Company name", 100),
        companyWebsite: httpsUrl(body.companyWebsite, "Company website"),
        title: text(body.title, "Offer title", 120),
        destination: text(body.destination, "Destination", 100),
        country: text(body.country, "Country", 80),
        departureArea: text(body.departureArea, "Departure area", 100),
        category: text(body.category, "Category", 60),
        price,
        currency,
        durationHours,
        description: text(body.description, "Description", 1000),
        offerUrl: httpsUrl(body.offerUrl, "Booking or source link")
    };
}

function isAdmin(request) {
    const authorization = request.headers.authorization || "";
    return ADMIN_TOKEN && authorization === `Bearer ${ADMIN_TOKEN}`;
}

async function handleApi(request, response, url) {
    if (request.method === "GET" && url.pathname === "/api/health") {
        return sendJson(response, 200, { ok: true });
    }

    if (request.method === "GET" && url.pathname === "/api/offers") {
        const destination = url.searchParams.get("destination");
        const rows = destination
            ? database.prepare(`SELECT ${publicOfferFields} FROM offers WHERE status = 'approved' AND destination = ? COLLATE NOCASE ORDER BY reviewed_at DESC, id DESC`).all(destination)
            : database.prepare(`SELECT ${publicOfferFields} FROM offers WHERE status = 'approved' ORDER BY reviewed_at DESC, id DESC`).all();
        return sendJson(response, 200, { offers: rows });
    }

    if (request.method === "POST" && url.pathname === "/api/offers") {
        const offer = validateOffer(await readJson(request));
        const result = database.prepare(`
            INSERT INTO offers (
                company_name, company_website, title, destination, country, departure_area,
                category, price, currency, duration_hours, description, offer_url
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            offer.companyName,
            offer.companyWebsite,
            offer.title,
            offer.destination,
            offer.country,
            offer.departureArea,
            offer.category,
            offer.price,
            offer.currency,
            offer.durationHours,
            offer.description,
            offer.offerUrl
        );
        return sendJson(response, 201, {
            id: Number(result.lastInsertRowid),
            status: "pending",
            message: "Offer submitted. It will appear after its company and source links are reviewed."
        });
    }

    if (url.pathname === "/api/admin/offers") {
        if (!ADMIN_TOKEN) {
            return sendJson(response, 503, { error: "Set ADMIN_TOKEN to enable offer review." });
        }
        if (!isAdmin(request)) {
            return sendJson(response, 401, { error: "Valid admin authorization is required." });
        }
        if (request.method === "GET") {
            const rows = database.prepare(`SELECT ${publicOfferFields}, status FROM offers WHERE status = 'pending' ORDER BY submitted_at ASC`).all();
            return sendJson(response, 200, { offers: rows });
        }
    }

    const reviewMatch = url.pathname.match(/^\/api\/admin\/offers\/(\d+)$/);
    if (reviewMatch && request.method === "PATCH") {
        if (!ADMIN_TOKEN) {
            return sendJson(response, 503, { error: "Set ADMIN_TOKEN to enable offer review." });
        }
        if (!isAdmin(request)) {
            return sendJson(response, 401, { error: "Valid admin authorization is required." });
        }
        const body = await readJson(request);
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return sendJson(response, 400, { error: "Send the review status as a JSON object." });
        }
        if (!["approved", "rejected"].includes(body.status)) {
            return sendJson(response, 400, { error: "Status must be approved or rejected." });
        }
        const result = database.prepare(`
            UPDATE offers SET status = ?, reviewed_at = CURRENT_TIMESTAMP
            WHERE id = ? AND status = 'pending'
        `).run(body.status, Number(reviewMatch[1]));
        if (result.changes === 0) {
            return sendJson(response, 404, { error: "Pending offer not found." });
        }
        return sendJson(response, 200, { id: Number(reviewMatch[1]), status: body.status });
    }

    return sendJson(response, 404, { error: "API endpoint not found." });
}

const server = http.createServer(async (request, response) => {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) {
        try {
            await handleApi(request, response, url);
        } catch (error) {
            if (response.headersSent || response.destroyed) return;
            sendJson(response, error.status || 500, {
                error: error.status ? error.message : "The request could not be completed."
            });
        }
        return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        return response.end();
    }

    let pathname;
    try {
        pathname = decodeURIComponent(url.pathname);
    } catch {
        response.writeHead(400);
        return response.end("Invalid URL.");
    }
    const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const filePath = path.resolve(ROOT, relativePath);
    if (!filePath.startsWith(`${ROOT}${path.sep}`)) {
        response.writeHead(403);
        return response.end("Forbidden.");
    }

    fs.stat(filePath, (statError, stat) => {
        if (statError || !stat.isFile()) {
            response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            return response.end("Not found.");
        }
        response.writeHead(200, {
            "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
            "X-Content-Type-Options": "nosniff"
        });
        if (request.method === "HEAD") return response.end();
        fs.createReadStream(filePath).pipe(response);
    });
});

server.listen(PORT, () => {
    console.log(`Safarly is running at http://localhost:${PORT}`);
});

function shutdown() {
    server.close(() => {
        database.close();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

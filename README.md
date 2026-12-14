# Safarly

## Run locally

Requires Node.js 22.13 or newer. No third-party Node packages are needed.

```sh
npm start
```

Open `http://localhost:3000`. Company offers and their review status are stored in the local `safarly.sqlite` SQLite database.

## Company offers

Companies submit an offer from **Experiences → Add a company offer**. They must provide a company website, a booking/source link, a departure area, their price, and its three-letter currency code. New offers remain pending and are not shown to travelers until reviewed. Travelers can set their departure area to see matching company prices.

Set an admin token when starting the server to review submissions:

```sh
ADMIN_TOKEN=replace-with-a-long-random-value npm start
```

List pending submissions and approve one with the same token:

```sh
curl -H "Authorization: Bearer $ADMIN_TOKEN" http://localhost:3000/api/admin/offers
curl -X PATCH -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"approved"}' \
  http://localhost:3000/api/admin/offers/1
```

Approved offers appear on the Experiences page. Their displayed price and currency are exactly what the company submitted; planning budgets are explicitly labeled estimates. The app does not invent company ratings, visitor counts, or live exchange rates.

## Maps and location

My Trips includes curated multi-stop walks for supported destinations, street/satellite map layers, and a link that opens those stops in Google Maps. Browser location is requested only when the traveler selects **Use my current location**; it is used to suggest a departure area, not to change company prices.
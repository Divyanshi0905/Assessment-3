# Review API — Assignment 3 (combines Assignment 1 + 2 + 3)

A small Express + MongoDB (Mongoose) REST API for product reviews, built in
three layers:

- **Model** (`src/model/reviewModel.js`) — Mongoose schema & DB-level validation (Assignment 1)
- **Validation** (`src/validationSchema/`, `src/middleware/validationMiddleware.js`) — Joi request validation (Assignment 2)
- **Route / Controller / Service** (`src/routes`, `src/controller`, `src/service`) — clean separation of concerns (Assignment 3)

## Project structure

```
review-api/
├── src/
│   ├── model/reviewModel.js
│   ├── validationSchema/reviewValidationSchema.js
│   ├── middleware/
│   │   ├── validationMiddleware.js
│   │   └── errorHandler.js
│   ├── service/reviewService.js       (DB logic — no req/res)
│   ├── controller/reviewController.js (req/res only, calls service)
│   ├── routes/review.route.js         (pure routing)
│   ├── utils/AppError.js
│   ├── utils/asyncHandler.js
│   ├── config/db.js
│   ├── app.js
│   └── server.js
├── test.js        (Assignment 1's 4 required test cases)
├── package.json
└── .env.example
```

## Setup & run

```bash
cd review-api
npm install
cp .env.example .env      # edit MONGO_URI if needed
npm run dev                # or: npm start
```

API base URL: `http://localhost:5000/api/reviews`

| Method | Route              | Validates      |
|--------|---------------------|----------------|
| POST   | `/createReview`      | body           |
| GET    | `/getReviews`        | query          |
| GET    | `/:id`                | params         |
| PATCH  | `/:id`                | params + body  |
| DELETE | `/:id`                | params         |

Run the Assignment 1 test cases:

```bash
node test.js
```

## Committing as "Assessment 3"

```bash
cd review-api
git init
git add .
git commit -m "Assessment 3"
```

If you want this pushed to an existing remote:

```bash
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```

---

## Soch ke batao — reflection answers

### Assignment 1

**1. Frontend pe validation hai, phir schema me dobara kyun?**
Frontend validation is only a UX nicety — it runs in the browser, and anyone
can bypass it entirely with Postman, curl, or by editing the JS. The database
has no idea a frontend ever existed. Schema-level validation is the only
validation that's guaranteed to run no matter *how* the request arrived
(API client, script, another internal service), so it's the real safety net.

**2. `trim: true` na lagao to `" Rahul "` aur `"Rahul"` same maanega ya alag?**
Alag. Without `trim`, they're different strings byte-for-byte, so a
duplicate-check (like the one in Assignment 3) would miss a "duplicate"
that only differs by whitespace, and you'd get messy display data.

**3. `default: "pending"` aur `required: true` dono saath — theek hai kya?**
Not recommended together. If a field has a `default`, Mongoose fills it in
whenever the field is `undefined` — so `required` is redundant for the
"missing field" case. Where it gets confusing is if a client sends an empty
string `""`: `required` treats that as missing and throws, while `default`
never kicks in (the field *was* provided, just empty). This project only
puts `default` on `status`, not `required`, to avoid that ambiguity.

### Assignment 2

**1. Mongoose validation hai hi — Joi ki alag zaroorat kyun?**
Two solid reasons: (a) Joi validates the *shape and origin* of a request
(body vs query vs params, unknown-field stripping) before it ever reaches
business logic — Mongoose only validates the final document being saved,
so it can't catch things like a malicious extra field in the body. (b) Joi
gives fast, cheap, request-level rejection (no DB round-trip) with
consistent, custom error messages across every route — useful even for
routes/fields that never touch Mongoose at all (e.g. query params like
`page`/`limit`).

**2. `?limit=5` bhejne pe string aati hai ya number?**
String — all query string values in Express arrive as strings, because a URL
is just text. Joi's `convert: true` (the default, set explicitly in
`validationMiddleware.js`) coerces `"5"` into the number `5` after
validating it fits the `number()` rule.

**3. `stripUnknown: true` na lagayein to `{"status": "approved"}` bhejne pe kya hoga?**
Since `status` isn't defined in `createReviewSchema`, Joi's default
behaviour is to *reject* the whole request with an "is not allowed" error
— annoying for legitimate clients sending harmless extra fields. Worse, if
someone mistakenly used `.unknown(true)` instead of stripping, the extra
`status` field would pass through untouched and could let a user
self-approve their own review (a mass-assignment bug). `stripUnknown: true`
solves both: unknown fields are silently dropped, not rejected and not
saved.

**4. `{"rating": 6, "title": "x"}` — dono galat hain. Dono errors ek saath milenge?**
Yes, both — because `validationMiddleware.js` calls `schema.validate()`
with `abortEarly: false`. By default Joi stops at the first error
(`abortEarly: true`); setting it to `false` collects every validation
failure in one pass so the client can fix everything in one round trip
instead of one-error-at-a-time.

### Assignment 3

**1. Route me sab kuch likha hota to CRON job me logic reuse ho paata?**
No. The original single-file version calls `res.send()` / `res.status()`
directly inside the DB logic, and it expects an Express `req` object to
read `req.body`/`req.query`. A CRON job has neither an incoming HTTP
request nor a response to send — it would either crash immediately
(`res is not defined`) or you'd have to copy-paste and rewrite the DB
logic, duplicating (and eventually desyncing) it from the route version.
With the service layer, a CRON job just does
`require("./service/reviewService")` and calls a plain function.

**2. Service me `res.status(400).send()` likh doge to kya problem hogi?**
It couples the service to Express and to HTTP entirely. The service would
stop being reusable outside a request/response cycle (no CRON jobs, no
other transport like a message queue, no easy unit testing without mocking
`res`), and it would also swallow the actual error — the controller would
never get a chance to decide *how* to respond (JSON shape, logging,
different status per caller), because the response would already be sent.

**3. Duplicate review — 400 ya 409?**
409 Conflict. This project throws `AppError(..., 409)` for it. Reasoning:
400 Bad Request means the request itself is malformed or invalid (missing
field, bad type, out-of-range value) — but `{title, comment, rating,
reviewerName}` here is perfectly valid input. The actual problem is that it
conflicts with a resource that already exists on the server (the same
reviewer already reviewed this product) — that's precisely what 409 is for.

## Bonus items implemented

- `helpfulCount` field (Number, default 0, cannot be negative)
- `comment` custom validator rejects whitespace-only strings
- `minRating` + `maxRating` in `getReviewsSchema`, with `maxRating` required
  to be greater than `minRating` via `Joi.ref()`
- `sortBy=rating:desc` / `sortBy=createdAt:asc` support in `getReviews`,
  restricted to a whitelist (`ALLOWED_SORT_FIELDS`) so a client can't sort
  on arbitrary fields

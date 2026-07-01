# AuthProj

Simple authentication demo per plan.md: Node.js + Express + MongoDB + JWT (access + refresh tokens).

Setup

1. Copy `.env.sample` to `.env` and fill values (do NOT commit `.env`).
2. Install deps:

```bash
npm install
```

3. Start server:

```bash
npm run dev
```

Open http://localhost:5000 to use the frontend demo.

Notes


MongoDB / Atlas notes

- Fill `MONGO_URI` in your `.env` with your connection string. Example Atlas SRV URI:

	`mongodb+srv://<dbUser>:<password>@cluster0.abcde.mongodb.net/mydb?retryWrites=true&w=majority`

- If using Atlas, make sure to add your IP to Network Access (or `0.0.0.0/0` for testing) so the server can connect.
- If you still see `Operation 'users.findOne()' buffering timed out`, it means the server couldn't connect to MongoDB — verify `MONGO_URI`, credentials, and network access then restart the app.

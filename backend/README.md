# Billeterie Backend

## Configuration
Create a `.env` file in `backend/` with:

```
MONGODB_URI=mongodb+srv://<user>:<pass>@<host>/
MONGODB_DB=billeterie
PORT=4000
CORS_ORIGIN=http://localhost:3000
```

## Scripts
- `npm install`
- `npm run dev` (nodemon)
- `npm start`

## API
- `GET /health` → status
- `POST /api/auth/signup` → { fullName, whatsapp, password }

## 1. Troubleshooting Connection (Error P1001)
The error `Can't reach database server at localhost:5432` means you don't have a PostgreSQL database running locally.

**How to fix**:
- **Option A (Docker)**: If you have Docker installed, run:
  ```powershell
  docker run --name hotel-db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres
  ```
- **Option B (Cloud)**: Create a free database on [Supabase](https://supabase.com) or [Neon.tech](https://neon.tech) and paste the connection string into your `server/.env` file.

## 2. Generate Prisma Client
- **Command**: `cd server; npx prisma generate`

## 3. Database Sync
Once your DB is running and the `.env` is updated, run:
- **Command**: `npx prisma db push`

## 4. Database Seeding
I have updated `seed.ts` for Prisma 7 compatibility.
- **Command**: `npx prisma db seed`

## 5. Local AI Setup (Ollama)
The project now supports **Ollama** for running AI locally without an OpenAI API Key.

**How to set up**:
1.  **Download**: [ollama.com/download](https://ollama.com/download)
2.  **Pull Llama 3**: Run `ollama pull llama3` in your terminal.
3.  **Run Ollama**: Ensure the Ollama app is running in your taskbar.
4.  **Auto-Enable**: The server is already configured in `.env` to use Ollama by default if no OpenAI key is present.

---
**Status**: 95% Complete. AI is now local-ready.

# Job Importer – Local Setup Guide

This project has two parts:

- **Server** (Node.js + BullMQ + MongoDB)
- **Client** (Next.js dashboard)

Follow these steps to run everything locally.

## 1. Requirements

Install on your system:

- Node.js (v18+)
- npm
- MongoDB Atlas (cloud)
- Redis Cloud (cloud)

## 2. Set up MongoDB Atlas

1. Create a free cluster on MongoDB Atlas.
2. Create a database user with a username and password.
3. In “Network Access”, allow your IP address.
4. Click “Connect → Drivers” and copy the connection string.
5. Add a database name at the end, for example: mongodb+srv://<username>:<password>@<cluster-url>/jobs?retryWrites=true&w=majority


Use this as your `MONGO_URI`.

## 3. Set up Redis Cloud

1. Create a free Redis database on Redis Cloud.
2. Copy the connection endpoint and password.
3. Build your Redis URL like: rediss://default:<password>@<host>:<port>


Use this as your `REDIS_URL`.

## 4. Server Setup

```
cd server
npm install
copy .env.example .env     # Windows
# or cp .env.example .env  # macOS/Linux

PORT=4000
MONGO_URI=<your MongoDB Atlas URL>
REDIS_URL=<your Redis Cloud URL>

QUEUE_NAME=job_import_queue
BATCH_SIZE=50
WORKER_CONCURRENCY=3
FETCH_CRON=0 * * * *

Start the API server:
npm run dev

Start the worker (new terminal):
npm run worker
```

## 5. Client Setup (Frontend)

```
cd client
npm install
copy .env.example .env     # Windows

Open client/.env and set:
BACKEND_URL=http://localhost:4000

Start the Client:
npm run dev

Access the Dashboard in your browser:
http://localhost:3000/import-history
```
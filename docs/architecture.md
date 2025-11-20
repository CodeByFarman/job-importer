# Architecture Overview

Components:
- Fetcher: downloads XML/RSS feeds, normalizes items, enqueues batches into BullMQ
- Queue: BullMQ backed by Redis
- Worker: consumes batches, bulk upserts into MongoDB, writes import logs
- DB: MongoDB Atlas
- UI: Next.js admin showing import_logs table

require('dotenv').config();

const mongoose = require('mongoose');
const { Worker } = require('bullmq');
const { connection } = require('../services/redisConn');
const JobModel = require('../models/Job');
const ImportLog = require('../models/ImportLog');
const crypto = require('crypto');

const queueName = process.env.QUEUE_NAME || 'job_import_queue';
const concurrency = Number(process.env.WORKER_CONCURRENCY || 3);
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/job_importer';

async function startWorker() {
  // 1) Connect to MongoDB
  console.log('Worker connecting to MongoDB at', mongoUri);
  await mongoose.connect(mongoUri, {});
  console.log('Worker connected to MongoDB');

  // 2) Create BullMQ worker
  const worker = new Worker(
    queueName,
    async (job) => {
      const start = Date.now();
      const { sourceUrl, items } = job.data;

      const ops = [];
      const failed = [];

      for (const it of items) {
        try {
          const externalId =
            it.externalId ||
            crypto.createHash('sha1')
              .update((it.title || '') + (it.url || ''))
              .digest('hex');

          ops.push({
            updateOne: {
              filter: { externalId, sourceUrl },
              update: {
                $set: {
                  title: it.title || '',
                  company: it.company || '',
                  location: it.location || '',
                  description: it.description || '',
                  url: it.url || '',
                  type: it.type || '',
                  categories: it.categories || [],
                  raw: it.raw || it,
                },
                $setOnInsert: { createdAt: new Date() },
              },
              upsert: true,
            },
          });
        } catch (err) {
          failed.push({
            jobIdentifier: it.externalId || 'unknown',
            reason: String(err.message || err),
          });
        }
      }

      if (ops.length === 0) {
        await ImportLog.create({
          sourceUrl,
          runAt: new Date(),
          totalFetched: items.length,
          totalImported: 0,
          newJobs: 0,
          updatedJobs: 0,
          failedJobs: { count: failed.length, reasons: failed },
          durationMs: Date.now() - start,
        });
        return;
      }

      try {
        const bulk = await JobModel.bulkWrite(ops, { ordered: false });
        const newJobs = bulk.upsertedCount || 0;
        const updatedJobs = bulk.modifiedCount || 0;
        const totalImported = newJobs + updatedJobs;

        await ImportLog.create({
          sourceUrl,
          runAt: new Date(),
          totalFetched: items.length,
          totalImported,
          newJobs,
          updatedJobs,
          failedJobs: { count: failed.length, reasons: failed },
          durationMs: Date.now() - start,
        });
      } catch (err) {
        failed.push({ jobIdentifier: 'bulkWrite', reason: String(err.message || err) });
        await ImportLog.create({
          sourceUrl,
          runAt: new Date(),
          totalFetched: items.length,
          totalImported: 0,
          newJobs: 0,
          updatedJobs: 0,
          failedJobs: { count: failed.length, reasons: failed },
          durationMs: Date.now() - start,
        });
        throw err;
      }
    },
    {
      connection,
      concurrency,
    }
  );

  worker.on('completed', (job) => {
    console.log('Worker completed job', job.id);
  });

  worker.on('failed', (job, err) => {
    console.error('Worker failed job', job && job.id, err && err.message);
  });
}

// Start the worker and handle fatal errors
startWorker().catch((err) => {
  console.error('Worker fatal error', err);
  process.exit(1);
});

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
const { fetchFeedAndEnqueue } = require('./services/fetcher');
const importLogsRoute = require('./routes/importLogs');

const FEEDS = [
  'https://jobicy.com/?feed=job_feed',
  'https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time',
  'https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france',
  'https://jobicy.com/?feed=job_feed&job_categories=design-multimedia',
  'https://jobicy.com/?feed=job_feed&job_categories=data-science',
  'https://jobicy.com/?feed=job_feed&job_categories=copywriting',
  'https://jobicy.com/?feed=job_feed&job_categories=business',
  'https://jobicy.com/?feed=job_feed&job_categories=management',
  'https://www.higheredjobs.com/rss/articleFeed.cfm'
];


async function start() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/job_importer';
  console.log('Connecting to MongoDB at', mongoUri);
  await mongoose.connect(mongoUri, {});

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api/admin/import-logs', importLogsRoute);

  const port = process.env.PORT || 4000;
  app.listen(port, ()=> console.log('Server listening on', port));

  const cronExp = process.env.FETCH_CRON || '0 * * * *';
  cron.schedule(cronExp, async () => {
    console.log('Cron: fetching feeds at', new Date().toISOString());
    for (const f of FEEDS) {
      try {
        const cnt = await fetchFeedAndEnqueue(f);
        console.log('[cron] Enqueued', cnt, 'items from', f);
      } catch (err) {
        console.error('[cron] fetch error', f, err.message || err);
      }
    }
  });

  // initial fetch on startup
  for (const f of FEEDS) {
    try {
      const cnt = await fetchFeedAndEnqueue(f);
      console.log('[startup] Enqueued', cnt, 'items from', f);
    } catch (err) {
      console.error('[startup] fetch error', f, err.message || err);
    }
  }
}

start().catch(err=>{
  console.error('Fatal error', err);
  process.exit(1);
});

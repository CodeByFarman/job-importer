const axios = require('axios');
const xml2js = require('xml2js');
const crypto = require('crypto');
const { Queue } = require('bullmq');
const { connection } = require('./redisConn');

const queueName = process.env.QUEUE_NAME || 'job_import_queue';
const queue = new Queue(queueName, { connection });

const BATCH_SIZE = Number(process.env.BATCH_SIZE || 50);

function normalizeFeedToJobs(json, sourceUrl){
  const items = [];
  // Try RSS channel.item or feed.entry
  const channel = (json.rss && json.rss.channel) ? json.rss.channel : (json.feed ? json.feed : null);
  if(!channel) return items;

  const rawItems = channel.item || channel.entry || [];
  const list = Array.isArray(rawItems) ? rawItems : [rawItems];

  for(const it of list){
    const title = it.title ? (typeof it.title === 'object' ? it.title._ || it.title['#'] || '' : it.title) : '';
    const guid = it.guid || it.id || it.link || crypto.randomUUID();
    const description = it.description || it.summary || it.content || '';
    items.push({
      externalId: String(typeof guid === 'object' ? (guid._||guid['#']||'') : guid),
      title,
      company: it.company || '',
      location: it.location || '',
      description: (description && description._) ? description._ : description,
      url: it.link || (it.enclosure && it.enclosure.url) || '',
      type: it.type || '',
      categories: it.category ? (Array.isArray(it.category) ? it.category : [it.category]) : [],
      raw: it
    });
  }
  return items;
}

async function fetchFeedAndEnqueue(sourceUrl){
  const res = await axios.get(sourceUrl, { timeout: 20000, responseType: 'text' });
  const xml = res.data;
  const json = await xml2js.parseStringPromise(xml, { explicitArray: false, mergeAttrs: true });
  const normalized = normalizeFeedToJobs(json, sourceUrl);

  // dedupe by externalId
  const map = new Map();
  for(const it of normalized){
    if(!it.externalId) {
      it.externalId = crypto.createHash('sha1').update((it.title||'') + (it.url||'')).digest('hex');
    }
    map.set(it.externalId, it);
  }
  const final = Array.from(map.values());

  // enqueue in batches
  for(let i=0;i<final.length;i+=BATCH_SIZE){
    const batch = final.slice(i, i+BATCH_SIZE);
    await queue.add('import-batch', { sourceUrl, items: batch }, { attempts: 5, backoff: { type: 'exponential', delay: 2000 }});
  }
  return final.length;
}

module.exports = { fetchFeedAndEnqueue };

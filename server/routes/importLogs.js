const express = require('express');
const router = express.Router();
const ImportLog = require('../models/ImportLog');

router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Number(req.query.limit || 20));
    const q = {};
    if (req.query.sourceUrl) q.sourceUrl = req.query.sourceUrl;
    const data = await ImportLog.find(q).sort({ runAt: -1 }).skip((page-1)*limit).limit(limit).lean();
    const total = await ImportLog.countDocuments(q);
    res.json({ data, page, total });
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doc = await ImportLog.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'not found' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: String(err.message || err) });
  }
});

module.exports = router;

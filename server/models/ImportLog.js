const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ImportLog = new Schema({
  sourceUrl: String,
  runAt: {type: Date, default: Date.now},
  totalFetched: Number,
  totalImported: Number,
  newJobs: Number,
  updatedJobs: Number,
  failedJobs: {
    count: {type: Number, default:0},
    reasons: [{jobIdentifier: String, reason: String}]
  },
  durationMs: Number
});

module.exports = mongoose.model('ImportLog', ImportLog);

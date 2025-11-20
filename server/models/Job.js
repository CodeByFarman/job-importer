const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const JobSchema = new Schema({
  externalId: {type: String, required: true},
  sourceUrl: {type: String, required: true},
  title: String,
  company: String,
  location: String,
  description: String,
  url: String,
  type: String,
  categories: [String],
  raw: Schema.Types.Mixed
}, {timestamps:true});

JobSchema.index({externalId:1, sourceUrl:1}, {unique:true});

module.exports = mongoose.model('Job', JobSchema);

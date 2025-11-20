import axios from 'axios';

export default async function handler(req, res) {
  try {
    const q = req.url.replace('/api/proxy/import-logs','');
    const backend = process.env.BACKEND_URL || 'http://localhost:4000';
    const url = backend + '/api/admin/import-logs' + q;
    const r = await axios.get(url);
    res.status(r.status).json(r.data);
  } catch (err) {
    const status = err.response ? err.response.status : 500;
    const data = err.response ? err.response.data : { error: err.message };
    res.status(status).json(data);
  }
}

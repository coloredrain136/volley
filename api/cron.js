// Turn-timer sweep. Called every 15 min by Supabase (2-timer-job.sql)
// Needs: Authorization: Bearer <secret>. The secret lives in Supabase Vault (cron_volley); CRON_SECRET in Vercel is only
// its sha256, so Vercel's own once-a-day cron (it sends CRON_SECRET itself) is refused. Supabase runs this 96 times a day.
const crypto = require('crypto');
const { sweep, sendError } = require('./_lib/core');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const want = (process.env.CRON_SECRET || '').trim(), got = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!want || !got || crypto.createHash('sha256').update(got).digest('hex') !== want) return res.status(401).json({ error: 'unauthorized' });
  try { res.json({ ok: true, ...(await sweep()) }); }
  catch (e) { sendError(res, e); }
};

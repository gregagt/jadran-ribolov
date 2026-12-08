// Vercel funkcija: posrednik do EMODnet Bathymetry (WMS/WCS), ker brskalnik neposrednih klicev ne dovoli (CORS).
// Datoteka mora biti v mapi api/ v korenu repozitorija (api/emodnet.js).
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const q = Object.assign({}, req.query || {});
  const svc = String(q.svc || '').toLowerCase();
  delete q.svc;
  if (svc !== 'wms' && svc !== 'wcs') return res.status(400).json({ error: 'svc mora biti wms ali wcs' });
  const qs = new URLSearchParams();
  for (const k of Object.keys(q)) qs.append(k, Array.isArray(q[k]) ? q[k][0] : q[k]);
  const url = `https://ows.emodnet-bathymetry.eu/${svc}?${qs.toString()}`;
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 20000);
    const r = await fetch(url, { signal: ctrl.signal });
    clearTimeout(to);
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/octet-stream');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=3600');
    return res.status(r.status).send(buf);
  } catch (e) {
    return res.status(502).json({ error: 'EMODnet ni dosegljiv: ' + e.message });
  }
};

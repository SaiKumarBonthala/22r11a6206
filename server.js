const express = require('express');
const bodyParser = require('body-parser');
const yourLogger = require('./yourLogger');

const LoggingMiddleware = require('./yourLogger');
const { setLink, getLink, exists } = require('./storage');
const { validateCode, generateCode, ensureUnique } = require('./utils');

const app = express();
app.use(bodyParser.json());
app.use(LoggingMiddleware(yourLogger));

app.post('/shorten', (req, res) => {
  const { longUrl, customCode, validMinutes } = req.body;
  if (!longUrl || typeof longUrl !== 'string' || !/^https?:\/\//.test(longUrl)) {
    return res.status(400).json({ error: 'Invalid longUrl', code: 'INVALID_INPUT' });
  }

  let code;
  if (customCode) {
    if (!validateCode(customCode)) {
      return res.status(400).json({ error: 'Invalid customCode format', code: 'INVALID_CODE' });
    }
    if (exists(customCode)) {
      return res.status(409).json({ error: 'Custom shortcode already exists', code: 'CONFLICT' });
    }
    code = customCode;
  } else {
    code = ensureUnique(() => generateCode());
  }

  setLink(code, longUrl, parseInt(validMinutes, 10));
  const shortUrl = `${req.protocol}://${req.get('host')}/${code}`;
  const expireAt = new Date(Date.now() + (parseInt(validMinutes, 10) || 30) * 60 * 1000).toISOString();

  res.json({ shortUrl, expireAt });
});

app.get('/:code', (req, res) => {
  const result = getLink(req.params.code);
  if (!result) {
    return res.status(404).json({ error: 'Shortcode not found', code: 'NOT_FOUND' });
  }
  if (result.expired) {
    return res.status(410).json({ error: 'Shortcode expired', code: 'EXPIRED' });
  }
  return res.redirect(302, result.longUrl);
});
app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Internal Server Error', code: 'SERVER_ERROR' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => yourLogger.info({ event: 'server_start', port }));

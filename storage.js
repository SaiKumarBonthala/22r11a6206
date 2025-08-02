const store = new Map();

function setLink(code, longUrl, minutes) {
  const expireAt = Date.now() + (minutes || 30) * 60 * 1000;
  store.set(code, { longUrl, expireAt });
}

function getLink(code) {
  const entry = store.get(code);
  if (!entry) return null;
  if (Date.now() > entry.expireAt) {
    store.delete(code);
    return { expired: true };
  }
  return entry;
}

function exists(code) {
  return store.has(code);
}

module.exports = { setLink, getLink, exists };

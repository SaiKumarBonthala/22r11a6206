const BASE62 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function validateCode(code) {
  return /^[a-zA-Z0-9]{4,12}$/.test(code);
}

function generateCode(length = 6) {
  let s = '';
  for(let i = 0; i < length; i++){
    s += BASE62.charAt(Math.floor(Math.random() * BASE62.length));
  }
  return s;
}

function ensureUnique(autoGenFn) {
  let code;
  do {
    code = autoGenFn();
  } while (require('./storage').exists(code));
  return code;
}

module.exports = { validateCode, generateCode, ensureUnique };

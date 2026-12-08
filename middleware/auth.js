const crypto = require('node:crypto');

const COOKIE_NAME = 'ac_admin_session';
const SESSION_SECONDS = 8 * 60 * 60;
const secret = process.env.AUTH_SECRET || crypto.randomBytes(32).toString('hex');

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sign(value) {
  return crypto.createHmac('sha256', secret).update(value).digest('base64url');
}

function createToken(username) {
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function readToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
  if (!safeEqual(signature, sign(payload))) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!session.sub || session.exp <= Date.now() / 1000) return null;
    return session;
  } catch {
    return null;
  }
}

function cookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: SESSION_SECONDS * 1000 };
}

function getCookie(req) {
  const entry = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE_NAME}=`));
  return entry ? decodeURIComponent(entry.slice(COOKIE_NAME.length + 1)) : '';
}

function login(req, res) {
  const { username, password } = req.body || {};
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  if (typeof username !== 'string' || typeof password !== 'string' ||
      !safeEqual(username.trim(), adminUsername) || !safeEqual(password, adminPassword)) {
    return res.status(401).json({ message: 'Username or password is incorrect.' });
  }
  res.cookie(COOKIE_NAME, createToken(adminUsername), cookieOptions());
  res.json({ message: 'Signed in.' });
}

function logout(req, res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
  res.json({ message: 'Signed out.' });
}

function requireAuth(req, res, next) {
  const session = readToken(getCookie(req));
  if (session) {
    req.admin = { username: session.sub };
    return next();
  }
  if (req.path.startsWith('/api/') || req.path === '/students' || req.path.startsWith('/students/') || req.path === '/teachers' || req.path.startsWith('/teachers/')) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }
  if (/\.(?:css|js|svg|png|jpg|ico|woff2?)$/i.test(req.path)) return next();
  res.redirect('/login');
}

module.exports = { login, logout, requireAuth };

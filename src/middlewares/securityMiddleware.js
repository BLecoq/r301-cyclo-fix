const { randomBytes, timingSafeEqual } = require('node:crypto');

function csrf(req, res, next) {
  if (!req.session.csrfToken) req.session.csrfToken = randomBytes(32).toString('hex');
  res.locals.csrfToken = req.session.csrfToken;
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const token = req.body?._csrf || req.get('x-csrf-token');
  const expected = Buffer.from(req.session.csrfToken);
  const actual = typeof token === 'string' ? Buffer.from(token) : Buffer.alloc(0);
  if (actual.length === expected.length && timingSafeEqual(actual, expected)) return next();

  res.status(403).render('error', { title: 'Formulaire expiré', message: 'Rechargez le formulaire puis réessayez.' });
}

module.exports = { csrf };

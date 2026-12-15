const express = require('express');
const path = require('node:path');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./config/swagger');
const sessionConfig = require('./config/session');
const { loadUser } = require('./middlewares/authMiddleware');
const { csrf } = require('./middlewares/securityMiddleware');
const homeRoutes = require('./routes/homeRoutes');
const accountRoutes = require('./routes/accountRoutes');

const app = express();

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use((req, res, next) => {
  res.locals.currentUser = null;
  res.locals.csrfToken = '';
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: false, limit: '10kb', parameterLimit: 30 }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(sessionConfig.middleware());
app.use(loadUser);
app.use(csrf);
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use('/', homeRoutes);
app.use('/', accountRoutes);

app.use((req, res) => {
  res.status(404).render('error', { title: 'Page introuvable', message: 'Cette page n’existe pas.' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = [400, 413].includes(err.status) ? err.status : 500;
  console.error('Erreur lors du traitement de la requête.');
  res.status(status).render('error', {
    title: status === 500 ? 'Erreur du serveur' : 'Requête invalide',
    message: status === 500 ? 'Une erreur est survenue. Réessayez plus tard.' : 'Le formulaire transmis est invalide ou trop volumineux.'
  });
  console.error('Erreur lors du traitement de la requête :', err);
});

module.exports = app;

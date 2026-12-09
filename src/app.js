const express = require('express');
const path = require('node:path');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./config/swagger');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use((req, res, next) => {
  res.locals.currentUser = null;
  res.locals.csrfToken = '';
  next();
});

app.get('/', (req, res) => {
  res.render('home', { title: 'Accueil' });
});

module.exports = app;

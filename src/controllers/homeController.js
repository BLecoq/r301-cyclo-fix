function index(req, res) {
  res.render('home', { title: 'Accueil' });
}

module.exports = { index };

const app = require('./app');

const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`Cyclo’Fix est disponible sur http://localhost:${port}`);
});

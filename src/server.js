const app = require('./app');
const pool = require('./config/database');

const port = Number(process.env.PORT || 3000);

async function start() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Port invalide');
  }

  await pool.query('SELECT 1');

  const server = app.listen(port, () => {
    console.log(`Cyclo’Fix est disponible sur http://localhost:${port}`);
  });

  server.on('error', async () => {
    console.error('Impossible de démarrer le serveur HTTP. Vérifiez le port.');
    await pool.end();
    process.exitCode = 1;
  });

  async function stop() {
    server.close(async () => {
      await pool.end();
    });
  }

  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

start().catch(async () => {
  console.error('Démarrage impossible. Vérifiez le port et la connexion PostgreSQL dans .env.');
  await pool.end();
  process.exitCode = 1;
});

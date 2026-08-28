require('dotenv').config();

const { createApp } = require('./server/app');
const { connectDatabase } = require('./server/config/database');
const { ensureInitialAdmin } = require('./server/utils/bootstrapAdmin');

const port = Number(process.env.PORT || 5000);
const app = createApp();

async function initializeDatabase() {
  await connectDatabase();
  await ensureInitialAdmin();
}

async function startServer() {
  await initializeDatabase();
  app.listen(port, () => {
    console.log(`SportsSync MU is running at http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start SportsSync MU:', error);
    process.exit(1);
  });
} else {
  initializeDatabase().catch((error) => console.error('Unable to connect to MongoDB:', error.message));
}

module.exports = app;

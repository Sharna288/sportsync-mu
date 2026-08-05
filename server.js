require('dotenv').config();

const { createApp } = require('./server/app');
const { connectDatabase } = require('./server/config/database');

const port = Number(process.env.PORT || 5000);

async function startServer() {
  await connectDatabase();
  const app = createApp();
  app.listen(port, () => {
    console.log(`SportsSync MU is running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start SportsSync MU:', error);
  process.exit(1);
});

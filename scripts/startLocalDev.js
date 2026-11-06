require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const { createApp } = require('../server/app');
const { connectDatabase } = require('../server/config/database');
const { ensureInitialAdmin } = require('../server/utils/bootstrapAdmin');
const { seedClubContent } = require('./seedClubContent');

const projectDirectory = path.resolve(__dirname, '..');
const binaryDirectory = path.join(projectDirectory, '.cache', 'mongodb-binaries');
const databaseDirectory = path.join(projectDirectory, '.cache', 'sportsync-local-db');
const port = Number(process.env.PORT || 5000);

let replicaSet;
let server;
let shuttingDown = false;

async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;

  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await mongoose.disconnect();
  if (replicaSet) await replicaSet.stop();
  console.log('SportsSync local development server stopped.');
}

async function startLocalDevelopmentServer() {
  fs.mkdirSync(databaseDirectory, { recursive: true });

  replicaSet = await MongoMemoryReplSet.create({
    binary: { version: '7.0.14', downloadDir: binaryDirectory },
    replSet: { count: 1, name: 'sportsync-dev', storageEngine: 'wiredTiger' },
    instanceOpts: [{
      dbPath: databaseDirectory,
      ip: '127.0.0.1',
      port: 27017,
      storageEngine: 'wiredTiger'
    }]
  });

  process.env.MONGODB_URI = replicaSet.getUri('sportsync-mus');
  await connectDatabase();
  await ensureInitialAdmin();
  await seedClubContent();

  const app = createApp();
  await new Promise((resolve, reject) => {
    server = app.listen(port, resolve);
    server.once('error', reject);
  });
  console.log(`SportsSync MU is running at http://localhost:${port}`);
  console.log(`Local MongoDB data is saved in ${databaseDirectory}`);
}

async function stopAfterSignal() {
  try {
    await shutdown();
  } catch (error) {
    console.error('Unable to stop SportsSync cleanly:', error);
    process.exitCode = 1;
  }
}

process.once('SIGINT', stopAfterSignal);
process.once('SIGTERM', stopAfterSignal);

startLocalDevelopmentServer().catch(async (error) => {
  console.error('Unable to start SportsSync local development server:', error);
  try {
    await mongoose.disconnect();
    if (replicaSet) await replicaSet.stop();
  } catch (shutdownError) {
    console.error('Unable to clean up local MongoDB:', shutdownError);
  }
  process.exitCode = 1;
});

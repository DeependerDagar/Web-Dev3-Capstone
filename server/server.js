import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import config from './config/env.js';

async function startServer() {
  try {
    await connectDB(config.mongoUri);
    app.listen(config.port, () => {
      console.log(`CareerBridge API server running on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start CareerBridge server:', error.message);
    process.exit(1);
  }
}

startServer();

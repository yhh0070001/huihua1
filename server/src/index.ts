import 'reflect-metadata';
import dotenv from 'dotenv';
dotenv.config();

import { AppDataSource } from './config/database';
import app from './app';
import { startRecycleCleanupTask } from './tasks/recycleCleanup';
import { startChunkCleanupTask } from './tasks/chunkCleanup';

const PORT = process.env.PORT || 3000;

AppDataSource.initialize()
  .then(() => {
    console.log('Database connected successfully');
    startRecycleCleanupTask();
    startChunkCleanupTask();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });

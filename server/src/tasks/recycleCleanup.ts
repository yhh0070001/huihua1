import cron from 'node-cron';
import { RecycleService } from '../services/RecycleService';
import { APP_CONFIG } from '../config/app';

export const startRecycleCleanupTask = () => {
  // Run every day at 3:00 AM
  cron.schedule('0 3 * * *', async () => {
    console.log('Running recycle cleanup task...');
    try {
      await RecycleService.autoCleanExpired(APP_CONFIG.recycleAutoDeleteDays);
    } catch (error) {
      console.error('Recycle cleanup task failed:', error);
    }
  });
  console.log('Recycle cleanup task scheduled');
};

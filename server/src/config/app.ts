export const APP_CONFIG = {
  defaultStorageLimit: 5 * 1024 * 1024 * 1024, // 5GB
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  jwtAccessExpiry: '15m',
  jwtRefreshExpiry: '7d',
  loginMaxAttempts: 5,
  loginLockDuration: 15 * 60 * 1000, // 15 minutes
  recycleAutoDeleteDays: 30,
  shareDefaultExpiry: '7d',
  emailVerificationExpiry: 24 * 60 * 60, // 24 hours in seconds
};

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';

import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import fileRoutes from './routes/file';
import shareRoutes from './routes/share';
import recycleRoutes from './routes/recycle';
import adminRoutes from './routes/admin';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static files for avatars
app.use('/uploads/avatars', express.static(path.join(process.cwd(), 'uploads/avatars')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/s', shareRoutes);
app.use('/api/shares', shareRoutes);
app.use('/api/recycle', recycleRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

export default app;

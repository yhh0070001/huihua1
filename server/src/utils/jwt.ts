import jwt from 'jsonwebtoken';
import { APP_CONFIG } from '../config/app';

export interface JwtPayload {
  userId: number;
  role: string;
}

export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, APP_CONFIG.jwtSecret, {
    expiresIn: APP_CONFIG.jwtAccessExpiry,
  } as jwt.SignOptions);
};

export const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, APP_CONFIG.jwtSecret, {
    expiresIn: APP_CONFIG.jwtRefreshExpiry,
  } as jwt.SignOptions);
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, APP_CONFIG.jwtSecret) as JwtPayload;
};

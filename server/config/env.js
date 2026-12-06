
export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careerbridge',
  jwtSecret: process.env.JWT_SECRET || 'dev_only_careerbridge_secret_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  uploadStorage: process.env.UPLOAD_STORAGE || 'local',
  maxResumeSizeBytes: (Number(process.env.MAX_RESUME_SIZE_MB) || 5) * 1024 * 1024,
  maxLogoSizeBytes: 2 * 1024 * 1024,
};

export default config;

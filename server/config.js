import dotenv from 'dotenv';
dotenv.config();

export default {
  port: process.env.PORT || 5000,
  github: {
    token: process.env.GITHUB_TOKEN || '',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
  },
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  },
};

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';
import morgan from 'morgan';
import { AppDataSource } from './config/db';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { authRoutes } from './routes/auth.routes';
import { meetingRoutes } from './routes/meeting.routes';
import { initializeSignaling } from './sockets/signaling.socket';
import { config } from './config/env';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(helmet());
app.use(cors({
  origin: "*",
  credentials: true,
}));

// Development logging with Morgan
if (config.nodeEnv === 'development') {
  app.use(morgan('dev')); // Console logging in development only
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use(notFoundHandler);
app.use(errorHandler);

initializeSignaling(io);

const initializeApp = async () => {
  try {
    await AppDataSource.initialize();
    console.log('Database connection established successfully');
    
    server.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error('Failed to initialize application:', error);
    process.exit(1);
  }
};

initializeApp();

export { app, io };

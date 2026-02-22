import { DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { OTP } from '../entities/otp.entity';
import { MeetingChat } from '../entities/chat.entity';
import { MeetingRoom } from '../entities/meeting.entity';
import { Participant } from '../entities/participant.entity';
import { config } from './env';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: config.database.url,
  synchronize: true,
  logging: config.nodeEnv === 'development',
  entities: [User, OTP, MeetingRoom, Participant, MeetingChat],
  subscribers: [],
  migrations: [],
});

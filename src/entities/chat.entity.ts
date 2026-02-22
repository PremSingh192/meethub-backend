import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { MeetingRoom } from './meeting.entity';

@Entity('meeting_chats')
export class MeetingChat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  room_id: string;

  @Column()
  user_id: string;

  @Column()
  message: string;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => MeetingRoom, room => room.chat_messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_id' })
  room: MeetingRoom;

  @ManyToOne(() => User, user => user.chat_messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}

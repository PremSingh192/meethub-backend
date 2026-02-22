import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { MeetingChat } from './chat.entity';
import { MeetingRoom } from './meeting.entity';
import { Participant } from './participant.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ default: false })
  is_verified: boolean;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => MeetingRoom, room => room.host)
  hosted_rooms: MeetingRoom[];

  @OneToMany(() => Participant, participant => participant.user)
  participations: Participant[];

  @OneToMany(() => MeetingChat, chat => chat.user)
  chat_messages: MeetingChat[];
}

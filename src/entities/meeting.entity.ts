import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('meeting_rooms')
export class MeetingRoom {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  host_id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  room_code: string;

  @Column()
  password_hash: string;

  @Column()
  expires_at: Date;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => User, user => user.hosted_rooms, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'host_id' })
  host: User;

  @OneToMany('Participant', 'room', { cascade: true })
  participants: any[];

  @OneToMany('MeetingChat', 'room', { cascade: true })
  chat_messages: any[];
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { MeetingRoom } from './meeting.entity';

@Entity('participants')
export class Participant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  room_id: string;

  @Column()
  user_id: string;

  @Column({ default: 'participant' })
  role: 'host' | 'participant';

  @CreateDateColumn()
  joined_at: Date;

  @Column({ nullable: true })
  left_at: Date;

  @ManyToOne(() => MeetingRoom, room => room.participants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_id' })
  room: MeetingRoom;

  @ManyToOne(() => User, user => user.participations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}

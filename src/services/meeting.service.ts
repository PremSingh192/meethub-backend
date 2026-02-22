import { AppDataSource } from '../config/db';
import { MeetingRoom } from '../entities/meeting.entity';
import { Participant } from '../entities/participant.entity';
import { User } from '../entities/user.entity';
import { MeetingChat } from '../entities/chat.entity';
import { generateRoomCode } from '../helpers/generateOtp';
import { hashPassword, comparePassword } from '../helpers/hash';
import { MEETING_CONSTANTS } from '../constants/meeting.constants';
import { config } from '../config/env';

const meetingRepository = AppDataSource.getRepository(MeetingRoom);
const participantRepository = AppDataSource.getRepository(Participant);
const userRepository = AppDataSource.getRepository(User);
const chatRepository = AppDataSource.getRepository(MeetingChat);

export class MeetingService {
  async createRoom(hostId: string, title: string, password: string): Promise<any> {
    let roomCode: string;
    let existingRoom: MeetingRoom | null;

    do {
      roomCode = generateRoomCode(config.meeting.roomCodeLength);
      existingRoom = await meetingRepository.findOne({ where: { room_code: roomCode } });
    } while (existingRoom);

    const passwordHash = await hashPassword(password);
    const expiresAt = new Date(Date.now() + config.meeting.defaultRoomExpiryHours * 60 * 60 * 1000);

    const room = meetingRepository.create({
      host_id: hostId,
      title,
      room_code: roomCode,
      password_hash: passwordHash,
      expires_at: expiresAt,
      is_active: true,
    });

    await meetingRepository.save(room);

    const hostParticipant = participantRepository.create({
      room_id: room.id,
      user_id: hostId,
      role: MEETING_CONSTANTS.PARTICIPANT_ROLES.HOST,
    });
    await participantRepository.save(hostParticipant);

    return {
      id: room.id,
      title: room.title,
      room_code: room.room_code,
      expires_at: room.expires_at,
      is_active: room.is_active,
      created_at: room.created_at,
      invite_link: `https://app.com/join?room=${room.room_code}`,
    };
  }

  async getRoomByCode(roomCode: string): Promise<any> {
    const room = await meetingRepository.findOne({
      where: { room_code: roomCode, is_active: true },
      relations: ['host'],
    });

    if (!room) {
      throw new Error('Room not found or inactive');
    }

    if (new Date() > room.expires_at) {
      await meetingRepository.update(room.id, { is_active: false });
      throw new Error('Room has expired');
    }

    return {
      id: room.id,
      title: room.title,
      room_code: room.room_code,
      expires_at: room.expires_at,
      is_active: room.is_active,
      created_at: room.created_at,
      host: {
        id: room.host.id,
        name: room.host.name,
        email: room.host.email,
      },
    };
  }

  async joinRoom(userId: string, roomCode: string, password: string): Promise<any> {
    const room = await meetingRepository.findOne({
      where: { room_code: roomCode, is_active: true },
    });

    if (!room) {
      throw new Error('Room not found or inactive');
    }

    if (new Date() > room.expires_at) {
      await meetingRepository.update(room.id, { is_active: false });
      throw new Error('Room has expired');
    }

    const isPasswordValid = await comparePassword(password, room.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid room password');
    }

    const existingParticipant = await participantRepository.findOne({
      where: { room_id: room.id, user_id: userId, left_at: null as any },
    });

    if (existingParticipant) {
      throw new Error('User already joined this room');
    }

    const participant = participantRepository.create({
      room_id: room.id,
      user_id: userId,
      role: MEETING_CONSTANTS.PARTICIPANT_ROLES.PARTICIPANT,
    });
    await participantRepository.save(participant);

    const user = await userRepository.findOne({ where: { id: userId } });

    return {
      room: {
        id: room.id,
        title: room.title,
        room_code: room.room_code,
        expires_at: room.expires_at,
      },
      participant: {
        id: participant.id,
        role: participant.role,
        joined_at: participant.joined_at,
      },
      user: {
        id: user?.id,
        name: user?.name,
        email: user?.email,
        avatar: user?.avatar,
      },
    };
  }

  async leaveRoom(userId: string, roomCode: string): Promise<void> {
    const room = await meetingRepository.findOne({
      where: { room_code: roomCode },
    });

    if (!room) {
      throw new Error('Room not found');
    }

    const participant = await participantRepository.findOne({
      where: { room_id: room.id, user_id: userId, left_at: null as any },
    });

    if (!participant) {
      throw new Error('Participant not found in room');
    }

    await participantRepository.update(participant.id, { left_at: new Date() });
  }

  async getRoomParticipants(roomId: string): Promise<any[]> {
    const participants = await participantRepository.find({
      where: { room_id: roomId, left_at: null as any },
      relations: ['user'],
    });

    return participants.map(participant => ({
      id: participant.id,
      role: participant.role,
      joined_at: participant.joined_at,
      user: {
        id: participant.user.id,
        name: participant.user.name,
        email: participant.user.email,
        avatar: participant.user.avatar,
      },
    }));
  }

  async saveChatMessage(roomId: string, userId: string, message: string): Promise<any> {
    const emojiOnlyRegex = /^[\p{Emoji_Presentation}\p{Emoji}\u200D]+$/u;
    if (!emojiOnlyRegex.test(message)) {
      throw new Error('Only emoji messages are allowed');
    }

    const chatMessage = chatRepository.create({
      room_id: roomId,
      user_id: userId,
      message,
    });

    await chatRepository.save(chatMessage);

    const user = await userRepository.findOne({ where: { id: userId } });

    return {
      id: chatMessage.id,
      message: chatMessage.message,
      created_at: chatMessage.created_at,
      user: {
        id: user?.id,
        name: user?.name,
        avatar: user?.avatar,
      },
    };
  }

  async getRoomChat(roomId: string, limit: number = 50): Promise<any[]> {
    const messages = await chatRepository.find({
      where: { room_id: roomId },
      relations: ['user'],
      order: { created_at: 'DESC' },
      take: limit,
    });

    return messages.reverse().map(message => ({
      id: message.id,
      message: message.message,
      created_at: message.created_at,
      user: {
        id: message.user.id,
        name: message.user.name,
        avatar: message.user.avatar,
      },
    }));
  }

  async getUserRooms(userId: string): Promise<any[]> {
    const hostedRooms = await meetingRepository.find({
      where: { host_id: userId, is_active: true },
      order: { created_at: 'DESC' },
    });

    const participatedRooms = await participantRepository.find({
      where: { user_id: userId, left_at: null as any },
      relations: ['room'],
      order: { joined_at: 'DESC' },
    });

    const hosted = hostedRooms.map(room => ({
      id: room.id,
      title: room.title,
      room_code: room.room_code,
      expires_at: room.expires_at,
      is_active: room.is_active,
      created_at: room.created_at,
      role: MEETING_CONSTANTS.PARTICIPANT_ROLES.HOST,
    }));

    const participated = participatedRooms
      .filter(p => !hostedRooms.find(h => h.id === p.room.id))
      .map(p => ({
        id: p.room.id,
        title: p.room.title,
        room_code: p.room.room_code,
        expires_at: p.room.expires_at,
        is_active: p.room.is_active,
        created_at: p.room.created_at,
        role: p.role,
      }));

    return [...hosted, ...participated];
  }
}

import { Server, Socket } from 'socket.io';
import { AppDataSource } from '../config/db';
import { MeetingRoom } from '../entities/meeting.entity';
import { Participant } from '../entities/participant.entity';
import { MeetingService } from '../services/meeting.service';
import { MEETING_CONSTANTS } from '../constants/meeting.constants';

const meetingRepository = AppDataSource.getRepository(MeetingRoom);
const participantRepository = AppDataSource.getRepository(Participant);
const meetingService = new MeetingService();

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userEmail?: string;
}

interface ScreenShareState {
  [roomId: string]: string | null;
}

const screenShareState: ScreenShareState = {};

export const initializeSignaling = (io: Server) => {
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const jwt = require('../helpers/jwt');
      const payload = jwt.verifyToken(token);
      socket.userId = payload.userId;
      socket.userEmail = payload.email;
      next();
    } catch (error) {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userEmail} connected with socket ${socket.id}`);

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.JOIN_ROOM, async (data: { room_code: string }) => {
      try {
        const { room_code } = data;
        
        const room = await meetingRepository.findOne({
          where: { room_code, is_active: true },
        });

        if (!room) {
          socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: 'Room not found or inactive' });
          return;
        }

        const participant = await participantRepository.findOne({
          where: { 
            room_id: room.id, 
            user_id: socket.userId!, 
            left_at: null as any 
          },
        });

        if (!participant) {
          socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: 'Not a participant of this room' });
          return;
        }

        socket.join(room_code);
        socket.data.roomId = room.id;
        socket.data.roomCode = room_code;

        const participants = await meetingService.getRoomParticipants(room.id);
        
        socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.USER_JOINED, {
          user: { id: socket.userId, email: socket.userEmail },
          participants,
        });

        socket.to(room_code).emit(MEETING_CONSTANTS.SOCKET_EVENTS.USER_JOINED, {
          user: { id: socket.userId, email: socket.userEmail },
          participants,
        });

      } catch (error: any) {
        socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: error.message });
      }
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.OFFER, (data: { target: string; offer: any }) => {
      const { target, offer } = data;
      socket.to(target).emit(MEETING_CONSTANTS.SOCKET_EVENTS.OFFER, {
        from: socket.id,
        offer,
      });
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.ANSWER, (data: { target: string; answer: any }) => {
      const { target, answer } = data;
      socket.to(target).emit(MEETING_CONSTANTS.SOCKET_EVENTS.ANSWER, {
        from: socket.id,
        answer,
      });
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.ICE_CANDIDATE, (data: { target: string; candidate: any }) => {
      const { target, candidate } = data;
      socket.to(target).emit(MEETING_CONSTANTS.SOCKET_EVENTS.ICE_CANDIDATE, {
        from: socket.id,
        candidate,
      });
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.TOGGLE_VIDEO, (data: { isVideoOn: boolean }) => {
      const roomCode = socket.data.roomCode;
      if (roomCode) {
        socket.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.MEDIA_STATE_CHANGED, {
          userId: socket.userId,
          type: 'video',
          isVideoOn: data.isVideoOn,
        });
      }
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.TOGGLE_AUDIO, (data: { isAudioOn: boolean }) => {
      const roomCode = socket.data.roomCode;
      if (roomCode) {
        socket.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.MEDIA_STATE_CHANGED, {
          userId: socket.userId,
          type: 'audio',
          isAudioOn: data.isAudioOn,
        });
      }
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.SCREEN_SHARE_START, async () => {
      try {
        const roomId = socket.data.roomId;
        if (!roomId) {
          socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: 'Not in a room' });
          return;
        }

        if (screenShareState[roomId] && screenShareState[roomId] !== socket.userId) {
          socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { 
            message: 'Another user is already screen sharing' 
          });
          return;
        }

        screenShareState[roomId] = socket.userId || null;
        
        const roomCode = socket.data.roomCode;
        io.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.SCREEN_SHARE_USER_CHANGED, {
          screenSharingUserId: socket.userId,
        });

      } catch (error: any) {
        socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: error.message });
      }
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.SCREEN_SHARE_STOP, () => {
      const roomId = socket.data.roomId;
      if (roomId && screenShareState[roomId] === socket.userId) {
        screenShareState[roomId] = null;
        
        const roomCode = socket.data.roomCode;
        io.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.SCREEN_SHARE_USER_CHANGED, {
          screenSharingUserId: null,
        });
      }
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.CHAT_MESSAGE, async (data: { message: string }) => {
      try {
        const roomId = socket.data.roomId;
        if (!roomId) {
          socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: 'Not in a room' });
          return;
        }

        const chatMessage = await meetingService.saveChatMessage(
          roomId,
          socket.userId!,
          data.message
        );

        const roomCode = socket.data.roomCode;
        io.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.CHAT_MESSAGE, chatMessage);

      } catch (error: any) {
        socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: error.message });
      }
    });

    socket.on(MEETING_CONSTANTS.SOCKET_EVENTS.LEAVE_ROOM, async () => {
      try {
        const roomCode = socket.data.roomCode;
        if (roomCode) {
          await meetingService.leaveRoom(socket.userId!, roomCode);
          
          socket.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.USER_LEFT, {
            user: { id: socket.userId, email: socket.userEmail },
          });

          socket.leave(roomCode);
          socket.data.roomId = null;
          socket.data.roomCode = null;
        }
      } catch (error: any) {
        socket.emit(MEETING_CONSTANTS.SOCKET_EVENTS.ERROR, { message: error.message });
      }
    });

    socket.on('disconnect', async () => {
      try {
        console.log(`User ${socket.userEmail} disconnected`);
        
        const roomCode = socket.data.roomCode;
        if (roomCode) {
          const roomId = socket.data.roomId;
          
          if (screenShareState[roomId] === socket.userId) {
            screenShareState[roomId] = null;
            io.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.SCREEN_SHARE_USER_CHANGED, {
              screenSharingUserId: null,
            });
          }

          socket.to(roomCode).emit(MEETING_CONSTANTS.SOCKET_EVENTS.USER_LEFT, {
            user: { id: socket.userId, email: socket.userEmail },
          });
        }
      } catch (error) {
        console.error('Error handling disconnect:', error);
      }
    });
  });
};

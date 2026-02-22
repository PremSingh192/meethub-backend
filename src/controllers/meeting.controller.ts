import { Request, Response } from 'express';
import { MeetingService } from '../services/meeting.service';
import { sendSuccess, sendError } from '../helpers/response';
import Joi from 'joi';

const meetingService = new MeetingService();

const createRoomSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  password: Joi.string().min(4).max(50).required(),
});

const joinRoomSchema = Joi.object({
  room_code: Joi.string().length(6).pattern(/^[A-Z0-9]+$/).required(),
  password: Joi.string().required(),
});

export class MeetingController {
  async createRoom(req: Request, res: Response) {
    try {
      const { error } = createRoomSchema.validate(req.body);
      if (error) {
        return sendError(res, 'Invalid request data', 400, error.details[0].message);
      }

      const userId = (req as any).user?.userId;
      if (!userId) {
        return sendError(res, 'User not authenticated', 401);
      }

      const { title, password } = req.body;
      const room = await meetingService.createRoom(userId, title, password);
      
      return sendSuccess(res, 'Room created successfully', room, 201);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to create room', 500);
    }
  }

  async getRoomByCode(req: Request, res: Response) {
    try {
      const { room_code } = req.params;
      
      if (!room_code) {
        return sendError(res, 'Room code is required', 400);
      }

      const room = await meetingService.getRoomByCode(room_code);
      return sendSuccess(res, 'Room retrieved successfully', room);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get room', 404);
    }
  }

  async joinRoom(req: Request, res: Response) {
    try {
      const { error } = joinRoomSchema.validate(req.body);
      if (error) {
        return sendError(res, 'Invalid request data', 400, error.details[0].message);
      }

      const userId = (req as any).user?.userId;
      if (!userId) {
        return sendError(res, 'User not authenticated', 401);
      }

      const { room_code, password } = req.body;
      const result = await meetingService.joinRoom(userId, room_code, password);
      
      return sendSuccess(res, 'Joined room successfully', result);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to join room', 400);
    }
  }

  async leaveRoom(req: Request, res: Response) {
    try {
      const { room_code } = req.params;
      
      if (!room_code) {
        return sendError(res, 'Room code is required', 400);
      }

      const userId = (req as any).user?.userId;
      if (!userId) {
        return sendError(res, 'User not authenticated', 401);
      }

      await meetingService.leaveRoom(userId, room_code);
      return sendSuccess(res, 'Left room successfully');
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to leave room', 400);
    }
  }

  async getRoomParticipants(req: Request, res: Response) {
    try {
      const { room_id } = req.params;
      
      if (!room_id) {
        return sendError(res, 'Room ID is required', 400);
      }

      const participants = await meetingService.getRoomParticipants(room_id);
      return sendSuccess(res, 'Participants retrieved successfully', participants);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get participants', 500);
    }
  }

  async getRoomChat(req: Request, res: Response) {
    try {
      const { room_id } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      
      if (!room_id) {
        return sendError(res, 'Room ID is required', 400);
      }

      const messages = await meetingService.getRoomChat(room_id, limit);
      return sendSuccess(res, 'Chat messages retrieved successfully', messages);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get chat messages', 500);
    }
  }

  async getUserRooms(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return sendError(res, 'User not authenticated', 401);
      }

      const rooms = await meetingService.getUserRooms(userId);
      return sendSuccess(res, 'User rooms retrieved successfully', rooms);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get user rooms', 500);
    }
  }
}

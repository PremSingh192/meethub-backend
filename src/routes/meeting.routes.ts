import { Router } from 'express';
import { MeetingController } from '../controllers/meeting.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();
const meetingController = new MeetingController();

router.use(authenticateToken);

router.post('/rooms', meetingController.createRoom.bind(meetingController));
router.get('/rooms/:room_code', meetingController.getRoomByCode.bind(meetingController));
router.post('/join', meetingController.joinRoom.bind(meetingController));
router.post('/leave/:room_code', meetingController.leaveRoom.bind(meetingController));
router.get('/rooms/:room_id/participants', meetingController.getRoomParticipants.bind(meetingController));
router.get('/rooms/:room_id/chat', meetingController.getRoomChat.bind(meetingController));
router.get('/my-rooms', meetingController.getUserRooms.bind(meetingController));

export { router as meetingRoutes };

# Google Meet Clone Backend

A production-ready Express.js backend for a Google Meet clone with TypeORM and PostgreSQL.

## Features

- **Passwordless Authentication**: Email OTP with auto user creation
- **JWT Sessions**: Secure token-based authentication
- **Meeting Rooms**: Create rooms with unique codes and passwords
- **WebRTC Signaling**: Real-time audio/video communication via Socket.IO
- **Screen Sharing**: One active screen share per room
- **Persistent Chat**: Emoji-only messages with database persistence
- **Rate Limiting**: OTP API protection
- **Production Ready**: Error handling, validation, security

## Tech Stack

- **Node.js** with TypeScript
- **Express.js** framework
- **TypeORM** with PostgreSQL
- **Socket.IO** for WebRTC signaling
- **JWT** for authentication
- **Nodemailer** for OTP emails
- **Bcrypt** for password hashing
- **Joi** for validation
- **Rate Limiting** for API protection

## Project Structure

```
src/
 ├── config/          # Database and environment configuration
 ├── constants/       # Application constants
 ├── helpers/         # Utility functions (JWT, OTP, hashing)
 ├── entities/        # TypeORM entities
 ├── services/        # Business logic layer
 ├── controllers/     # HTTP request handlers
 ├── routes/          # API routes
 ├── middlewares/     # Authentication and error handling
 ├── sockets/         # Socket.IO signaling server
 ├── app.ts          # Express app setup
 └── server.ts       # Application entry point
```

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
- Database URL
- Email settings (Gmail SMTP)
- JWT secret
- Frontend URL

5. Start the development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to email
- `POST /api/auth/verify-otp` - Verify OTP and get JWT
- `GET /api/auth/profile` - Get user profile (protected)

### Meetings
- `POST /api/meetings/rooms` - Create meeting room (protected)
- `GET /api/meetings/rooms/:room_code` - Get room details
- `POST /api/meetings/join` - Join meeting room (protected)
- `POST /api/meetings/leave/:room_code` - Leave meeting room (protected)
- `GET /api/meetings/rooms/:room_id/participants` - Get room participants
- `GET /api/meetings/rooms/:room_id/chat` - Get room chat history
- `GET /api/meetings/my-rooms` - Get user's rooms (protected)

## Socket.IO Events

### Connection
- `join-room` - Join a meeting room
- `leave-room` - Leave a meeting room

### WebRTC Signaling
- `offer` - Send WebRTC offer
- `answer` - Send WebRTC answer
- `ice-candidate` - Send ICE candidate

### Media Control
- `toggle-video` - Toggle video state
- `toggle-audio` - Toggle audio state
- `screen-share-start` - Start screen sharing
- `screen-share-stop` - Stop screen sharing

### Chat
- `chat-message` - Send emoji message

### System Events
- `user-joined` - User joined room
- `user-left` - User left room
- `media-state-changed` - User media state changed
- `screen-share-user-changed` - Screen share state changed
- `error` - Error event

## Database Schema

### Users
- `id` (UUID, Primary Key)
- `email` (Unique)
- `name`
- `avatar`
- `is_verified`
- `created_at`

### OTP
- `id` (UUID, Primary Key)
- `email`
- `otp`
- `expires_at`
- `is_used`
- `created_at`

### Meeting Rooms
- `id` (UUID, Primary Key)
- `host_id` (Foreign Key)
- `title`
- `room_code` (Unique)
- `password_hash`
- `expires_at`
- `is_active`
- `created_at`

### Participants
- `id` (UUID, Primary Key)
- `room_id` (Foreign Key)
- `user_id` (Foreign Key)
- `role` (host/participant)
- `joined_at`
- `left_at`

### Meeting Chat
- `id` (UUID, Primary Key)
- `room_id` (Foreign Key)
- `user_id` (Foreign Key)
- `message` (Emoji only)
- `created_at`

## Environment Variables

See `.env.example` for all required environment variables.

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong JWT secret
3. Configure production database
4. Set up email service
5. Configure CORS with frontend URL
6. Use HTTPS
7. Set up reverse proxy (nginx)

## Security Features

- JWT authentication
- Rate limiting on OTP endpoints
- Input validation with Joi
- SQL injection prevention via TypeORM
- XSS protection via Helmet
- CORS configuration
- Password hashing with bcrypt

## License

MIT

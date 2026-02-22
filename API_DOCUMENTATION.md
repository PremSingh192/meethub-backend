# Google Meet Clone - API Documentation

This document provides complete API documentation for integrating the backend with a Next.js frontend.

## Base URL

```
Development: http://localhost:3000
Production: https://your-api-domain.com
```

## Authentication Flow

### 1. Send OTP
**Endpoint:** `POST /api/auth/send-otp`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "message": "OTP sent successfully"
  }
}
```

**Rate Limiting:** 5 requests per 15 minutes per email

### 2. Verify OTP
**Endpoint:** `POST /api/auth/verify-otp`

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid-string",
      "email": "user@example.com",
      "name": "user",
      "avatar": null,
      "is_verified": true
    }
  }
}
```

### 3. Get Profile
**Endpoint:** `GET /api/auth/profile`

**Headers:** 
```
Authorization: Bearer <JWT_TOKEN>
```

**Response:**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "uuid-string",
    "email": "user@example.com",
    "name": "user",
    "avatar": null,
    "is_verified": true
  }
}
```

## Meeting Management

### 1. Create Room
**Endpoint:** `POST /api/meetings/rooms`

**Headers:** 
```
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**
```json
{
  "title": "Team Meeting",
  "password": "room123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Room created successfully",
  "data": {
    "id": "room-uuid",
    "title": "Team Meeting",
    "room_code": "ABC123",
    "expires_at": "2024-02-22T20:00:00.000Z",
    "is_active": true,
    "created_at": "2024-02-21T20:00:00.000Z",
    "invite_link": "https://app.com/join?room=ABC123"
  }
}
```

### 2. Get Room Details
**Endpoint:** `GET /api/meetings/rooms/{room_code}`

**Response:**
```json
{
  "success": true,
  "message": "Room retrieved successfully",
  "data": {
    "id": "room-uuid",
    "title": "Team Meeting",
    "room_code": "ABC123",
    "expires_at": "2024-02-22T20:00:00.000Z",
    "is_active": true,
    "created_at": "2024-02-21T20:00:00.000Z",
    "host": {
      "id": "host-uuid",
      "name": "Host Name",
      "email": "host@example.com"
    }
  }
}
```

### 3. Join Room
**Endpoint:** `POST /api/meetings/join`

**Headers:** 
```
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**
```json
{
  "room_code": "ABC123",
  "password": "room123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Joined room successfully",
  "data": {
    "room": {
      "id": "room-uuid",
      "title": "Team Meeting",
      "room_code": "ABC123",
      "expires_at": "2024-02-22T20:00:00.000Z"
    },
    "participant": {
      "id": "participant-uuid",
      "role": "participant",
      "joined_at": "2024-02-21T20:00:00.000Z"
    },
    "user": {
      "id": "user-uuid",
      "name": "User Name",
      "email": "user@example.com",
      "avatar": null
    }
  }
}
```

### 4. Leave Room
**Endpoint:** `POST /api/meetings/leave/{room_code}`

**Headers:** 
```
Authorization: Bearer <JWT_TOKEN>
```

**Response:**
```json
{
  "success": true,
  "message": "Left room successfully"
}
```

### 5. Get Room Participants
**Endpoint:** `GET /api/meetings/rooms/{room_id}/participants`

**Response:**
```json
{
  "success": true,
  "message": "Participants retrieved successfully",
  "data": [
    {
      "id": "participant-uuid",
      "role": "host",
      "joined_at": "2024-02-21T20:00:00.000Z",
      "user": {
        "id": "user-uuid",
        "name": "Host Name",
        "email": "host@example.com",
        "avatar": null
      }
    },
    {
      "id": "participant-uuid-2",
      "role": "participant",
      "joined_at": "2024-02-21T20:05:00.000Z",
      "user": {
        "id": "user-uuid-2",
        "name": "Participant Name",
        "email": "participant@example.com",
        "avatar": null
      }
    }
  ]
}
```

### 6. Get Room Chat History
**Endpoint:** `GET /api/meetings/rooms/{room_id}/chat?limit=50`

**Response:**
```json
{
  "success": true,
  "message": "Chat messages retrieved successfully",
  "data": [
    {
      "id": "chat-uuid",
      "message": "👍",
      "created_at": "2024-02-21T20:10:00.000Z",
      "user": {
        "id": "user-uuid",
        "name": "User Name",
        "avatar": null
      }
    }
  ]
}
```

### 7. Get User Rooms
**Endpoint:** `GET /api/meetings/my-rooms`

**Headers:** 
```
Authorization: Bearer <JWT_TOKEN>
```

**Response:**
```json
{
  "success": true,
  "message": "User rooms retrieved successfully",
  "data": [
    {
      "id": "room-uuid-1",
      "title": "Team Meeting",
      "room_code": "ABC123",
      "expires_at": "2024-02-22T20:00:00.000Z",
      "is_active": true,
      "created_at": "2024-02-21T20:00:00.000Z",
      "role": "host"
    },
    {
      "id": "room-uuid-2",
      "title": "Client Call",
      "room_code": "XYZ789",
      "expires_at": "2024-02-22T22:00:00.000Z",
      "is_active": true,
      "created_at": "2024-02-21T18:00:00.000Z",
      "role": "participant"
    }
  ]
}
```

## Socket.IO Events

### Connection
**URL:** `ws://localhost:3000` (or your production URL)

**Authentication:** Pass JWT token in auth object:
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Socket Events

#### Join Room
```javascript
// Client sends
socket.emit('join-room', { room_code: 'ABC123' });

// Server responds
socket.on('user-joined', (data) => {
  console.log(data.user); // User who joined
  console.log(data.participants); // All participants
});
```

#### WebRTC Signaling
```javascript
// Send offer
socket.emit('offer', { 
  target: 'socket-id-of-target-user', 
  offer: rtcOffer 
});

// Receive offer
socket.on('offer', (data) => {
  console.log(data.from); // Sender socket ID
  console.log(data.offer); // RTC offer
});

// Send answer
socket.emit('answer', { 
  target: 'socket-id-of-target-user', 
  answer: rtcAnswer 
});

// Receive answer
socket.on('answer', (data) => {
  console.log(data.from); // Sender socket ID
  console.log(data.answer); // RTC answer
});

// Send ICE candidate
socket.emit('ice-candidate', { 
  target: 'socket-id-of-target-user', 
  candidate: iceCandidate 
});

// Receive ICE candidate
socket.on('ice-candidate', (data) => {
  console.log(data.from); // Sender socket ID
  console.log(data.candidate); // ICE candidate
});
```

#### Media Control
```javascript
// Toggle video
socket.emit('toggle-video', { isVideoOn: false });

// Receive media state changes
socket.on('media-state-changed', (data) => {
  console.log(data.userId); // User who changed state
  console.log(data.type); // 'video' or 'audio'
  console.log(data.isVideoOn || data.isAudioOn); // New state
});

// Toggle audio
socket.emit('toggle-audio', { isAudioOn: true });

// Start screen sharing
socket.emit('screen-share-start');

// Stop screen sharing
socket.emit('screen-share-stop');

// Receive screen share state changes
socket.on('screen-share-user-changed', (data) => {
  console.log(data.screenSharingUserId); // User ID or null
});
```

#### Chat
```javascript
// Send emoji message
socket.emit('chat-message', { message: '👍' });

// Receive chat messages
socket.on('chat-message', (data) => {
  console.log(data.id); // Message ID
  console.log(data.message); // Emoji message
  console.log(data.created_at); // Timestamp
  console.log(data.user); // User info
});
```

#### Leave Room
```javascript
// Leave room
socket.emit('leave-room');

// Receive user left notifications
socket.on('user-left', (data) => {
  console.log(data.user); // User who left
});
```

#### Error Handling
```javascript
socket.on('error', (data) => {
  console.error(data.message); // Error message
});
```

## Error Responses

All endpoints return consistent error format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (development only)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created (room creation)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid token/OTP)
- `404` - Not Found (room not found)
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

## Rate Limiting

- **OTP Endpoint:** 5 requests per 15 minutes per email
- **Headers included:** Rate limit info in response headers

## Security Notes

1. **JWT Token:** Include in all protected requests as `Authorization: Bearer <token>`
2. **Password Security:** Room passwords are hashed using bcrypt
3. **CORS:** Currently configured to allow all origins (update for production)
4. **Input Validation:** All inputs validated using Joi schemas
5. **SQL Injection Protection:** TypeORM prevents SQL injection

## Integration Examples

### Next.js API Client Example

```javascript
// api/auth.js
export const sendOTP = async (email) => {
  const response = await fetch('http://localhost:3000/api/auth/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  return response.json();
};

export const verifyOTP = async (email, otp) => {
  const response = await fetch('http://localhost:3000/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp })
  });
  return response.json();
};

// Socket hook
export const useSocket = (token) => {
  const [socket, setSocket] = useState(null);
  
  useEffect(() => {
    const socketInstance = io('http://localhost:3000', {
      auth: { token }
    });
    
    socketInstance.on('connect', () => {
      setSocket(socketInstance);
    });
    
    return () => socketInstance.disconnect();
  }, [token]);
  
  return socket;
};
```

## Environment Variables

For frontend integration, ensure these are configured:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=http://localhost:3000
```

## Testing

Use the health endpoint to verify API is running:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-02-21T20:00:00.000Z"
}
```

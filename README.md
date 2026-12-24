# MeetLite – Real-Time Video Meeting Application

MeetLite is a simple one-to-one video communication application that allows users to create meetings and invite others using a shareable meeting link.

## Features

- Create meetings with a unique meeting link.
- Join meetings using an invite link.
- Real-time audio and video communication.
- Screen sharing during meetings.
- Persistent chat between participants.
- Store meeting and participant details in MongoDB.
- Track participant joining and leaving times.
- Automatically end meetings when all participants leave.
- Automatic reconnection after temporary internet interruptions.

## Technology Stack

**Frontend**
- Next.js
- React.js
- TypeScript
- Tailwind CSS
- LiveKit Client

**Backend**
- Node.js
- Express.js
- TypeScript
- Socket.IO

**Database and Communication**
- MongoDB Atlas
- Mongoose
- LiveKit

## Project Structure

```text
MeetLite/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.ts
│   ├── .gitignore
│   └── package.json
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/PriyaDas2003/MeetLite.git
cd MeetLite
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_URL=your_livekit_server_url
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the application:

http://localhost:3000

## Security

- Environment variables are stored in `.env` files.
- API credentials and database connection strings are not committed to GitHub.
- `.gitignore` excludes environment files and dependency folders.

## Future Improvements

- AI-powered meeting transcription and summaries.
- Temporary meeting recordings with automatic deletion.
- Improved meeting security and privacy controls.
- Better monitoring and scalability.

## Author

Developed as a real-time video meeting application project.

**MeetLite – Simple. Connected. Real-Time.**
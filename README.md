# Career Guidance and Employment Integration Platform

A comprehensive web application designed to assist high school students in Lesotho with discovering higher learning institutions, applying for courses, and facilitating career placement upon graduation. The platform supports multiple user roles: Admin, Institute, Student, and Company.

## Features

### Admin Module
- Login and manage higher learning institutions
- Add/manage faculties and courses
- Publish admissions and monitor users
- Manage registered companies
- View system reports

### Institute Module
- Register/login with email verification
- Manage faculties and courses
- View student applications
- Publish admissions and manage student status
- Update institution profile

### Student Module
- Register/login with email verification
- Apply for up to two courses per institution
- View admissions results
- Upload transcripts and certificates
- Apply for job postings
- Receive job notifications

### Company Module
- Register/login with email verification
- Post job opportunities
- View filtered qualified applicants
- Update company profile

## Tech Stack

- **Frontend:** React.js
- **Backend:** Node.js with Express
- **Database:** Firebase Firestore
- **Authentication:** Firebase Auth with JWT
- **Hosting:** Cloud platform (AWS/Firebase/Vercel)
- **Version Control:** GitHub

## Project Structure

```
career-guidance/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env
├── src/
│   ├── components/
│   │   ├── Admin/
│   │   ├── Institute/
│   │   ├── Student/
│   │   ├── Company/
│   │   └── Shared/
│   ├── pages/
│   ├── context/
│   ├── utils/
│   ├── hooks/
│   └── App.js
├── public/
├── package.json
├── README.md
└── .gitignore
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase project

### 1. Clone the Repository
```bash
git clone <repository-url>
cd career-guidance
```

### 2. Firebase Setup
1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database
3. Enable Authentication with Email/Password
4. Enable Storage for file uploads
5. Generate a service account key (for backend)
6. Get your Firebase config (for frontend)

### 3. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```
PORT=5000
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
JWT_SECRET=your-jwt-secret
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
```

Run the backend:
```bash
npm start
```

### 4. Frontend Setup
```bash
cd ..
npm install
```

Create a `.env` file in the root directory:
```
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-auth-domain
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-storage-bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

Run the frontend:
```bash
npm start
```

### 5. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Available Scripts

### Frontend
- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App

### Backend
- `npm start` - Starts the server
- `npm run dev` - Starts the server with nodemon (if installed)

## Deployment

1. Build the frontend: `npm run build`
2. Deploy backend to your cloud platform (e.g., AWS, Heroku)
3. Deploy frontend to Firebase Hosting, Vercel, or Netlify
4. Update environment variables for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

# BuildX

BuildX is a text-based social media application inspired by X (Twitter).

I built this project as part of the Coding Club IIT Guwahati
Software Development Recruitment Task.

The project focuses on learning full-stack web development,
REST APIs, authentication and database management.

## Features

- User registration and login
- Session-based authentication
- User onboarding and profile editing
- Create text posts with a 280-character limit
- For You and Following feeds
- Like, repost and bookmark posts
- Reply to posts and view threads
- Follow and unfollow users
- Delete your own posts
- Post view counts
- Search users and posts
- Trending hashtags
- In-app notifications
- Persistent MongoDB storage
- Database seed script

## Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | Express Session |
| Password Hashing | bcryptjs |
| Icons | Lucide |

## Project Structure

```text
BuildX/
├── backend/
│   ├── config/
│   ├── controller/
│   ├── data/
│   ├── models/
│   ├── Routes/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── signup.html
│   ├── onboarding.html
│   ├── style.css
│   ├── auth.css
│   ├── script.js
│   └── auth.js
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Prerequisites

- Node.js v26.15.1 (tested version)
- npm
- MongoDB Community Server or MongoDB Atlas
- Git

### 2. Clone the repository

```bash
git clone https://github.com/sagarkhadke590-design/BuildX.git
cd BuildX
```

### 3. Install dependencies

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend directory using
`.env.example` as a reference.

```env
MONGODB_URI=mongodb://127.0.0.1:27017/buildx
SESSION_SECRET=replace_with_a_random_secret
```

For local MongoDB, make sure the MongoDB server is running.

For MongoDB Atlas, replace MONGODB_URI with your own
connection string and configure database network access.

Use a unique random session secret.

### 5. Seed the database

```bash
npm run seed
```

The seed script creates sample data including:

- 8 user accounts
- 20 original text posts
- Sample replies
- Likes and reposts
- Followers and following relationships
- Hashtags and mentions

The script checks for existing sample users and posts
to avoid creating duplicates when run again.

### 6. Start the application

```bash
npm start
```

Open the following URL in your browser:

http://localhost:3000/login.html

The frontend is served directly by Express.
A separate frontend server is not required.

## Demo Accounts

These accounts are available after running the seed script
on a fresh database.

| Username | Password |
|----------|----------|
| demo_aman | BuildX@123 |
| demo_rahul | BuildX@123 |
| priya_tech | BuildX@123 |
| iitg_campus | BuildX@123 |

These credentials are intended for local demonstration only.

To test interactions between two users, open one account
in a normal browser window and another in an incognito window.

## API Endpoints

### Authentication

| Method | Endpoint |
|--------|----------|
| POST | /api/auth/signup |
| POST | /api/auth/login |
| GET | /api/auth/me |
| POST | /api/auth/logout |

### Users

| Method | Endpoint |
|--------|----------|
| GET | /api/users |
| GET | /api/users/:handle |
| PUT | /api/users/onboarding |
| PUT | /api/users/profile |
| POST | /api/users/:id/follow |

### Posts and Interactions

| Method | Endpoint |
|--------|----------|
| GET | /api/posts/feed?tab=foryou |
| GET | /api/posts/feed?tab=following |
| GET | /api/posts/:id |
| POST | /api/posts |
| DELETE | /api/posts/:id |
| POST | /api/posts/:id/like |
| POST | /api/posts/:id/repost |
| POST | /api/posts/:id/bookmark |
| POST | /api/posts/:id/reply |
| POST | /api/posts/:id/view |

### Search and Notifications

| Method | Endpoint |
|--------|----------|
| GET | /api/search?q=keyword |
| GET | /api/trends |
| GET | /api/notifications |
| PUT | /api/notifications/read |

## Database Design

The application uses Mongoose schemas for the following models:

- User
- Post
- Notification
- AIMessageMeta

Replies are stored as separate post documents linked
to their parent posts using parentPostId.

The AIMessageMeta schema is reserved for future AI integration.

## Implementation Scope

This submission focuses on the first three stages of Task A.

- Stage 1 — Frontend
- Stage 2 — Backend and REST APIs
- Stage 3 — MongoDB persistence and database seeding

## Known Limitations

- Mobile navigation is incomplete.
- Automatic new-post updates are not implemented.
- Today's News uses static sample content.
- AI accounts are sample profiles without AI integration.
- Redis caching is not implemented.
- Sessions use the default in-memory session store.
- Initial follow suggestions are not implemented.

## What I Learned

Through this project, I learned how to:

- Manipulate the DOM using JavaScript.
- Connect frontend and backend using the Fetch API.
- Work with asynchronous JavaScript and error handling.
- Build REST APIs using Express.
- Implement session-based authentication.
- Store and retrieve data using MongoDB and Mongoose.
- Use Git and GitHub for version control.

## Author

Sagar Khadke

First-Year B.Tech Student  
IIT Guwahati
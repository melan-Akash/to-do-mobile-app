# Full-Stack Todo List App (React Native Expo + Express + MongoDB)

A simple yet elegant full-stack Todo List application.

## Project Structure
- `/client`: React Native application using Expo.
- `/server`: Express.js backend with MongoDB/Mongoose.

---

## 1. Backend Setup (/server)

### Prerequisites
- Node.js installed.
- MongoDB Atlas account (or local MongoDB).

### Setup Steps
1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Update `MONGODB_URI` in `.env` with your MongoDB connection string.
5. Start the server:
   ```bash
   npm start
   ```
   The server will run on `http://localhost:5000`.

### MongoDB Atlas Setup
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new Cluster.
3. In "Network Access", add your current IP address (or `0.0.0.0/0` for access from anywhere).
4. In "Database Access", create a user with read/write permissions.
5. Click "Connect" -> "Connect your application" and copy the connection string.
6. Replace `<password>` with your database user password and `tododb` with your desired database name in the connection string.

---

## 2. Frontend Setup (/client)

### Prerequisites
- Expo Go app installed on your physical device (optional but recommended).
- Node.js installed.

### Setup Steps
1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. **Important for Physical Devices:**
   If you are testing on a physical device using Expo Go, you need to change the `API_URL` in `client/src/api/todoApi.js`.
   - Find your computer's local IP address (e.g., `192.168.1.XX`).
   - Update the `API_URL` to `http://192.168.1.XX:5000/api/todos`.
4. Start the Expo app:
   ```bash
   npx expo start
   ```
5. Scan the QR code with your Expo Go app (Android) or Camera app (iOS).

---

## Features
- **Add Tasks**: Quick input to create new todos.
- **Toggle Completion**: Tap on a task to mark it as done (strikes through text).
- **Delete Tasks**: Tap the trash icon to remove a task.
- **Pull-to-Refresh**: Swipe down to sync with the backend.
- **Persistent Data**: All tasks are stored in MongoDB.
- **Clean UI**: Minimal design with smooth interactions.

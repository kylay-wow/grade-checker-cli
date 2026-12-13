Student Grade Tracker

A full-stack web application that allows users to manage student records, calculate grades, and monitor academic performance. 
Built using React and Node.js with Express, the application provides a responsive interface and a REST API for managing student data.

Frontend: https://grade-calc-amber.vercel.app

Backend API: https://grade-checker-cli.onrender.com

Features:

1. Dashboard
View the total number of students.
View overall academic performance.
Display student grade summaries.

2. Student Management
View all student records.
Add new students with three assessment scores.
Edit existing student information and scores.
Delete student records.
Automatically calculate average scores and letter grades.

3. Analytics
View student performance statistics.
Visualise grade distributions.
Compare academic performance.

4. Additional Features
Responsive interface for desktop and mobile devices.
React Router navigation between pages.
REST API integration between frontend and backend.
Student records stored in a JSON file.

Grade Calculation

Each student is assessed using three scores. The application calculates the average and assigns a letter grade based on the following grading scale:

Average Score      Grade

90–100              A

80–89               B

70–79               C

60–69               D

Below 60            F

API Endpoints

The Express backend provides the following endpoints:

Method      Endpoint     Description

GET        /api/health   Check API status

GET        /api/students  Retrieve all students

POST       /api/students  Add a new student

PUT       /api/students/:id  Update a student

DELETE   /api/students/:id   Delete a student

Project Structure

<img width="147" height="232" alt="image" src="https://github.com/user-attachments/assets/bb9bb166-d6f4-4c5b-8242-85ca88e2defd" />

Installation and Setup

Prerequisites:

Node.js

npm

Git

1. Clone the repository

git clone https://github.com/kylay-wow/grade-checker-cli.git
cd grade-calculator

2. Install backend dependencies

Run this command in the project root directory:

npm install

3. Start the backend server

npm start

The backend server will run at:

http://localhost:3000

4. Install frontend dependencies

Open another terminal and navigate to the client folder:

cd client
npm install

5. Configure the API URL

Create a .env file inside the client folder:

VITE_API_URL=http://localhost:3000

For local development, this connects the React frontend to the local Express backend.

6. Start the frontend

Inside the client folder, run:

npm run dev

Open the local URL provided by Vite, usually:

http://localhost:5173

Deployment

The application is deployed using two separate services:

Frontend – Vercel

Hosts the React application.

Uses the client directory as the project root.

Uses Vite to build the production application.

Connects to the backend through the VITE_API_URL environment variable.

Backend – Render

Hosts the Express API.

Handles student record operations.

Stores student records in data/students.json.

Uses CORS to allow requests from the deployed frontend.

Screenshots

Dashboard:
<img width="911" height="528" alt="image" src="https://github.com/user-attachments/assets/9c0ac98e-ca0a-4466-a859-f33ab47ff5d8" />

Student Management:
<img width="910" height="434" alt="image" src="https://github.com/user-attachments/assets/9eab6f27-cf7f-4083-9759-138ef23a697c" />

Analytics:
<img width="905" height="529" alt="image" src="https://github.com/user-attachments/assets/aa940747-3ef6-4073-815f-c77043eabe37" />





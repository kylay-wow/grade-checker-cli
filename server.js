
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, 'data', 'students.json');

app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://grade-calc-dwxj7sx62-kai-dfef.vercel.app/'
    ]
}));
app.use(express.json());

// Make sure the data folder and file exist
if (!fs.existsSync(path.dirname(DATA_FILE))) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]');
}

// Read student records
function readStudents() {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// Save student records
function saveStudents(students) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
}

// Validate student information
function validStudent(name, scores) {
    return (
        typeof name === 'string' &&
        name.trim() !== '' &&
        Array.isArray(scores) &&
        scores.length === 3 &&
        scores.every(score =>
            score !== '' &&
            score !== null &&
            Number.isFinite(Number(score)) &&
            Number(score) >= 0 &&
            Number(score) <= 100
        )
    );
}

// Calculate average and grade
function calculateGrade(scores) {
    const average = scores.reduce((total, score) => total + score, 0) / scores.length;

    let grade;

    if (average >= 90) {
        grade = 'A';
    } else if (average >= 80) {
        grade = 'B';
    } else if (average >= 70) {
        grade = 'C';
    } else if (average >= 60) {
        grade = 'D';
    } else {
        grade = 'F';
    }

    return {
        average: Number(average.toFixed(2)),
        grade
    };
}

// Add calculated results to student records
function formatStudent(student) {
    return {
        ...student,
        ...calculateGrade(student.scores)
    };
}

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Student Grade Tracker API is running.'
    });
});

// Get all students
app.get('/api/students', (req, res) => {
    try {
        const students = readStudents();
        res.json(students.map(formatStudent));
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to load students.'
        });
    }
});

// Add a student
app.post('/api/students', (req, res) => {
    const { name, scores } = req.body;

    if (!validStudent(name, scores)) {
        return res.status(400).json({
            message: 'Enter a name and three scores between 0 and 100.'
        });
    }

    try {
        const students = readStudents();

        const newStudent = {
            id: students.length
                ? Math.max(...students.map(student => Number(student.id) || 0)) + 1
                : 1,
            name: name.trim(),
            scores: scores.map(Number)
        };

        students.push(newStudent);
        saveStudents(students);

        res.status(201).json(formatStudent(newStudent));
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to add student.'
        });
    }
});

// Update a student
app.put('/api/students/:id', (req, res) => {
    const id = Number(req.params.id);
    const { name, scores } = req.body;

    if (!Number.isInteger(id) || !validStudent(name, scores)) {
        return res.status(400).json({
            message: 'Invalid student information.'
        });
    }

    try {
        const students = readStudents();
        const student = students.find(student => student.id === id);

        if (!student) {
            return res.status(404).json({
                message: 'Student not found.'
            });
        }

        student.name = name.trim();
        student.scores = scores.map(Number);

        saveStudents(students);

        res.json(formatStudent(student));
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to update student.'
        });
    }
});

// Delete a student
app.delete('/api/students/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({
            message: 'Invalid student ID.'
        });
    }

    try {
        const students = readStudents();

        const updatedStudents = students.filter(
            student => student.id !== id
        );

        if (updatedStudents.length === students.length) {
            return res.status(404).json({
                message: 'Student not found.'
            });
        }

        saveStudents(updatedStudents);

        res.json({
            message: 'Student deleted successfully.'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to delete student.'
        });
    }
});

// Handle invalid API routes
app.use('/api', (req, res) => {
    res.status(404).json({
        message: 'API endpoint not found.'
    });
});

// Handle invalid JSON and other errors
app.use((error, req, res, next) => {
    console.error(error);
    res.status(400).json({
        message: 'Invalid request.'
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

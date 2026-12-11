
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, 'data', 'students.json');

app.use(cors({
    origin: 'https://kylay-wow.github.io'
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


function readStudents() {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
}


function saveStudents(students) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(students, null, 2)
    );
}


function validStudent(name, scores) {
    return (
        typeof name === 'string' &&
        name.trim() !== '' &&
        Array.isArray(scores) &&
        scores.length === 3 &&
        scores.every(score =>
            Number.isFinite(Number(score)) &&
            Number(score) >= 0 &&
            Number(score) <= 100
        )
    );
}


app.get('/api/students', (req, res) => {
    try {
        const students = readStudents();
        res.json(students);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to load students.'
        });
    }
});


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
                ? Math.max(...students.map(s => s.id)) + 1
                : 1,
            name: name.trim(),
            scores: scores.map(Number)
        };

        students.push(newStudent);
        saveStudents(students);

        res.status(201).json(newStudent);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to add student.'
        });
    }
});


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

        const student = students.find(s => s.id === id);

        if (!student) {
            return res.status(404).json({
                message: 'Student not found.'
            });
        }

        student.name = name.trim();
        student.scores = scores.map(Number);

        saveStudents(students);

        res.json(student);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to update student.'
        });
    }
});


app.delete('/api/students/:id', (req, res) => {
    const id = Number(req.params.id);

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


app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

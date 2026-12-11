
const form = document.getElementById('studentForm');

const studentId = document.getElementById('studentId');
const studentName = document.getElementById('studentName');

const scoreInputs = [
    document.getElementById('score1'),
    document.getElementById('score2'),
    document.getElementById('score3')
];

const studentTable = document.getElementById('studentTable');
const message = document.getElementById('message');
const preview = document.getElementById('preview');
const serverStatus = document.getElementById('serverStatus');

// Send requests to Node.js server
async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json'
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message);
    }

    return data;
}

// Calculate average
function calculateAverage(scores) {

    const total = scores.reduce(
        (sum, score) => sum + Number(score), 0
    );

    return total / scores.length;
}

// Determine grade
function calculateGrade(average) {

    if (average >= 90) return 'A';
    if (average >= 80) return 'B';
    if (average >= 70) return 'C';
    if (average >= 60) return 'D';

    return 'F';
}

// Update live preview while entering scores
function updatePreview() {

    const values = scoreInputs.map(input => input.value);

    if (values.some(value => value === '')) {
        preview.textContent = 'Average: - | Grade: -';
        return;
    }

    const scores = values.map(Number);

    if (scores.some(score => score < 0 || score > 100)) {
        preview.textContent = 'Scores must be between 0 and 100.';
        return;
    }

    const average = calculateAverage(scores);
    const grade = calculateGrade(average);

    preview.textContent =
        `Average: ${average.toFixed(2)} | Grade: ${grade}`;
}

// Check backend connection
async function checkServer() {

    try {
        await apiRequest('/api/students');

        serverStatus.textContent =
            'Connected to Node.js server';

        serverStatus.className = 'online';

    } catch (error) {

        serverStatus.textContent =
            'Unable to connect to Node.js server';

        serverStatus.className = 'offline';
    }
}

// Load student records
async function loadStudents() {

    try {

        const students = await apiRequest('/api/students');

        studentTable.innerHTML = '';

        if (students.length === 0) {

            studentTable.innerHTML =
                '<tr><td colspan="7">No students found.</td></tr>';

            return;
        }

        students.forEach(student => {

            const average = calculateAverage(student.scores);
            const grade = calculateGrade(average);

            const row = document.createElement('tr');

            const values = [
                student.name,
                ...student.scores,
                average.toFixed(2),
                grade
            ];

            values.forEach(value => {

                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);

            });

            const actions = document.createElement('td');
            actions.className = 'actions';

            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';
            editButton.className = 'edit-button';

            editButton.addEventListener('click', () => {
                editStudent(student);
            });

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.className = 'delete-button';

            deleteButton.addEventListener('click', () => {
                deleteStudent(student.id);
            });

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);

            row.appendChild(actions);

            studentTable.appendChild(row);

        });

    } catch (error) {

        studentTable.innerHTML =
            '<tr><td colspan="7">Unable to load student records.</td></tr>';

        message.textContent = error.message;
    }
}

// Add or update student
form.addEventListener('submit', async function(event) {

    event.preventDefault();

    const name = studentName.value.trim();

    const scores = scoreInputs.map(input =>
        Number(input.value)
    );

    if (
        !name ||
        scoreInputs.some(input => input.value === '') ||
        scores.some(score =>
            !Number.isFinite(score) || score < 0 || score > 100
        )
    ) {

        message.textContent =
            'Enter a name and three scores between 0 and 100.';

        return;
    }

    const id = studentId.value;

    const isEditing = id !== '';

    const url = isEditing
        ? `/api/students/${id}`
        : '/api/students';

    const method = isEditing ? 'PUT' : 'POST';

    try {

        await apiRequest(url, {
            method: method,
            body: JSON.stringify({
                name: name,
                scores: scores
            })
        });

        message.textContent = isEditing
            ? 'Student updated successfully!'
            : 'Student added successfully!';

        resetForm();

        await loadStudents();

    } catch (error) {

        message.textContent = error.message;
    }

});

// Load student information into the form
function editStudent(student) {

    studentId.value = student.id;

    studentName.value = student.name;

    scoreInputs.forEach((input, index) => {
        input.value = student.scores[index];
    });

    document.getElementById('formTitle').textContent =
        'Edit Student';

    document.getElementById('saveButton').textContent =
        'Save Changes';

    document.getElementById('cancelButton').hidden = false;

    updatePreview();

    message.textContent =
        'Edit the information and save your changes.';

}

// Delete student
async function deleteStudent(id) {

    const confirmDelete = confirm(
        'Are you sure you want to delete this student?'
    );

    if (!confirmDelete) return;

    try {

        await apiRequest(`/api/students/${id}`, {
            method: 'DELETE'
        });

        message.textContent =
            'Student deleted successfully!';

        if (studentId.value === String(id)) {
            resetForm();
        }

        await loadStudents();

    } catch (error) {

        message.textContent = error.message;
    }
}

// Reset form
function resetForm() {

    form.reset();

    studentId.value = '';

    document.getElementById('formTitle').textContent =
        'Add Student';

    document.getElementById('saveButton').textContent =
        'Add Student';

    document.getElementById('cancelButton').hidden = true;

    updatePreview();
}

// Live preview when scores change
scoreInputs.forEach(input => {
    input.addEventListener('input', updatePreview);
});

// Cancel editing
document.getElementById('cancelButton')
    .addEventListener('click', resetForm);

// Refresh student records
document.getElementById('refreshButton')
    .addEventListener('click', loadStudents);

// Start application
checkServer();
loadStudents();
updatePreview();

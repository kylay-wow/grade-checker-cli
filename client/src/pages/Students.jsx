
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

const emptyForm = {
    name: '',
    scores: ['', '', '']
};

export default function Students() {
    const [students, setStudents] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function loadStudents() {
        try {
            const data = await apiRequest('/api/students');
            setStudents(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadStudents();
    }, []);

    function updateScore(index, value) {
        const updated = [...form.scores];
        updated[index] = value;
        setForm({ ...form, scores: updated });
    }

    function resetForm() {
        setForm(emptyForm);
        setEditingId(null);
        setError('');
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!form.name.trim() || form.scores.some(score => score === '')) {
            setError('Please enter a name and all three scores.');
            return;
        }

        const scores = form.scores.map(Number);

        if (scores.some(score => !Number.isFinite(score) || score < 0 || score > 100)) {
            setError('Scores must be between 0 and 100.');
            return;
        }

        setSaving(true);

        try {
            const isEditing = editingId !== null;

            await apiRequest(
                isEditing ? `/api/students/${editingId}` : '/api/students',
                {
                    method: isEditing ? 'PUT' : 'POST',
                    body: JSON.stringify({
                        name: form.name,
                        scores
                    })
                }
            );

            resetForm();
            await loadStudents();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    function handleEdit(student) {
        setEditingId(student.id);
        setForm({
            name: student.name,
            scores: student.scores.map(String)
        });
        setError('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function handleDelete(id, name) {
        if (!window.confirm(`Delete ${name}? This action cannot be undone.`)) {
            return;
        }

        setError('');

        try {
            await apiRequest(`/api/students/${id}`, {
                method: 'DELETE'
            });

            await loadStudents();

            if (editingId === id) {
                resetForm();
            }
        } catch (err) {
            setError(err.message);
        }
    }

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <p>Loading students...</p>;

    return (
        <div>
            <div className="page-heading">
                <div>
                    <p className="eyebrow">MANAGEMENT</p>
                    <h1>Students</h1>
                    <p className="muted">Manage student records and academic results.</p>
                </div>
                <span className="record-count">{students.length} records</span>
            </div>

            <section className="content-card form-card">
                <div className="section-heading">
                    <div>
                        <h2>{editingId !== null ? 'Edit Student' : 'Add New Student'}</h2>
                        <p className="muted">Enter student details and assessment scores.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Student Name</label>
                        <input
                            type="text"
                            placeholder="Enter student name"
                            value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="scores-grid">
                        {form.scores.map((score, index) => (
                            <div className="form-group" key={index}>
                                <label>Assessment {index + 1}</label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    placeholder="0 - 100"
                                    value={score}
                                    onChange={e => updateScore(index, e.target.value)}
                                    required
                                />
                            </div>
                        ))}
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <div className="form-actions">
                        <button type="submit" className="primary-button" disabled={saving}>
                            {saving ? 'Saving...' : editingId !== null ? 'Update Student' : 'Add Student'}
                        </button>

                        {editingId !== null && (
                            <button type="button" className="secondary-button" onClick={resetForm}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="content-card">
                <div className="section-heading">
                    <div>
                        <h2>Student Records</h2>
                        <p className="muted">View and manage all registered students.</p>
                    </div>
                    <input
                        className="search-input"
                        type="search"
                        placeholder="Search students..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Student Name</th>
                                <th>Scores</th>
                                <th>Average</th>
                                <th>Grade</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredStudents.map(student => (
                                <tr key={student.id}>
                                    <td>#{student.id}</td>
                                    <td><strong>{student.name}</strong></td>
                                    <td>{student.scores.join(' / ')}</td>
                                    <td>{student.average.toFixed(2)}%</td>
                                    <td>
                                        <span className={`grade grade-${student.grade}`}>
                                            {student.grade}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="edit-button"
                                                onClick={() => handleEdit(student)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="delete-button"
                                                onClick={() => handleDelete(student.id, student.name)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredStudents.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="empty-state">
                                        No students found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

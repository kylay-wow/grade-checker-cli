
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';

export default function Dashboard() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        apiRequest('/api/students')
            .then(setStudents)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const average = students.length
        ? students.reduce((sum, s) => sum + s.average, 0) / students.length
        : 0;

    const passed = students.filter(s => s.average >= 60).length;

    const highest = students.length
        ? Math.max(...students.map(s => s.average))
        : 0;

    if (loading) return <p>Loading dashboard...</p>;

    return (
        <div>
            <div className="page-heading">
                <div>
                    <p className="eyebrow">OVERVIEW</p>
                    <h1>Dashboard</h1>
                    <p className="muted">Welcome to your student grade management system.</p>
                </div>
                <Link to="/students" className="primary-button">
                    Manage Students
                </Link>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="stats-grid">
                <div className="stat-card">
                    <span>Total Students</span>
                    <h2>{students.length}</h2>
                    <small>Registered students</small>
                </div>

                <div className="stat-card">
                    <span>Class Average</span>
                    <h2>{average.toFixed(2)}%</h2>
                    <small>Overall performance</small>
                </div>

                <div className="stat-card">
                    <span>Pass Rate</span>
                    <h2>{students.length ? (passed / students.length * 100).toFixed(1) : 0}%</h2>
                    <small>{passed} students passed</small>
                </div>

                <div className="stat-card">
                    <span>Highest Average</span>
                    <h2>{highest.toFixed(2)}%</h2>
                    <small>Top student performance</small>
                </div>
            </div>

            <section className="content-card">
                <div className="section-heading">
                    <div>
                        <h2>Recent Student Records</h2>
                        <p className="muted">Latest student performance overview</p>
                    </div>
                    <Link to="/students" className="text-link">View all →</Link>
                </div>

                {students.length === 0 ? (
                    <p className="muted">No student records available yet.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Average</th>
                                    <th>Grade</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.slice(0, 5).map(student => (
                                    <tr key={student.id}>
                                        <td>
                                            <strong>{student.name}</strong>
                                            <small className="student-id">ID: {student.id}</small>
                                        </td>
                                        <td>{student.average.toFixed(2)}%</td>
                                        <td>
                                            <span className={`grade grade-${student.grade}`}>
                                                {student.grade}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

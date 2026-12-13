
import { useEffect, useState } from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { apiRequest } from '../api';

const gradeOrder = ['A', 'B', 'C', 'D', 'F'];

export default function Analytics() {
    const [students, setStudents] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        apiRequest('/api/students')
            .then(setStudents)
            .catch(err => setError(err.message));
    }, []);

    const gradeData = gradeOrder.map(grade => ({
        grade,
        students: students.filter(s => s.grade === grade).length
    }));

    const performanceData = students.map(student => ({
        name: student.name,
        average: student.average
    }));

    const gradeColors = ['#16a34a', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

    const average = students.length
        ? students.reduce((sum, s) => sum + s.average, 0) / students.length
        : 0;

    if (error) return <div className="error-message">{error}</div>;

    return (
        <div>
            <div className="page-heading">
                <div>
                    <p className="eyebrow">PERFORMANCE</p>
                    <h1>Analytics</h1>
                    <p className="muted">Understand class performance and grade distribution.</p>
                </div>
            </div>

            <div className="stats-grid analytics-stats">
                <div className="stat-card">
                    <span>Total Students</span>
                    <h2>{students.length}</h2>
                </div>

                <div className="stat-card">
                    <span>Class Average</span>
                    <h2>{average.toFixed(2)}%</h2>
                </div>

                <div className="stat-card">
                    <span>Top Grade</span>
                    <h2>{students.length ? Math.max(...students.map(s => s.average)).toFixed(2) + '%' : '—'}</h2>
                </div>
            </div>

            <div className="charts-grid">
                <section className="content-card chart-card">
                    <h2>Grade Distribution</h2>
                    <p className="muted">Number of students in each grade category.</p>

                    {students.length === 0 ? (
                        <p className="muted">No data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={gradeData.filter(item => item.students > 0)}
                                    dataKey="students"
                                    nameKey="grade"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={95}
                                    label
                                >
                                    {gradeData.filter(item => item.students > 0).map(item => (
                                        <Cell
                                            key={item.grade}
                                            fill={gradeColors[gradeOrder.indexOf(item.grade)]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </section>

                <section className="content-card chart-card">
                    <h2>Student Performance</h2>
                    <p className="muted">Average score for each student.</p>

                    {students.length === 0 ? (
                        <p className="muted">No data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={performanceData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Bar dataKey="average" name="Average (%)" fill="#5368d5" radius={[5, 5, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </section>
            </div>
        </div>
    );
}

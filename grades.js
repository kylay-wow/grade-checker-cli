const fs = require('fs')
const data = fs.readFileSync('students.json', 'utf-8');
const students = JSON.parse(data)

const results = []

for (const student of students){
    let total = 0

    for (const score of student.scores) {
        total += score;
    }

    const avg = total/student.scores.length

    let grade;
    if (avg >= 90){
        grade='A'
    } else if (avg >= 80){
        grade='B'
    }else if (avg >= 70){
        grade='C'
    }else if (avg >= 60){
        grade='D'
    }else {
        grade='F'
    }

    results.push({name: student.name, average: avg, grade: grade});
}

fs.writeFileSync('grades.json', JSON.stringify(results, null, 2));

console.table(results)

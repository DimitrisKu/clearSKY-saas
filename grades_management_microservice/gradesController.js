// gradesController.js
const pool = require('./db');
const xlsx = require('xlsx');
const fs = require('fs');

async function postGrades(req, res) {
    try {
        const { exam_period, number_of_grades, status } = req.body;
        const file = req.file;

        const workbook = xlsx.readFile(file.path);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = xlsx.utils.sheet_to_json(sheet, { range: 2 });

        const fullCourse = data[0]['Τμήμα Τάξης']; // π.χ. "ΔΟΜΕΣ ΔΕΔΟΜΕΝΩΝ (CS202)"
        const match = fullCourse.match(/^(.*?)\s*\((.*?)\)$/);
        const course_name = match ? match[1].trim() : fullCourse;
        const course_code = match ? match[2].trim() : `C-${Date.now()}`;

        if (!file) return res.status(400).json({ error: 'No file uploaded' });
        

        const instructorId = req.headers['x-user-id'];
        const instructorName = req.headers['x-user-username'];


        if (!instructorId) {
        return res.status(401).json({ error: 'Unauthorized: No instructor info' });
        }

        // skip first 2 rows

        const connection = await pool.getConnection();

        const periodRows = await connection.query(
        "SELECT id FROM exam_periods WHERE period_name = ?", 
        [exam_period]
        );

        let exam_period_id;

        if (periodRows && periodRows.length) {
        exam_period_id = periodRows[0].id;
        } else {
        const insertResult = await connection.query(
            "INSERT INTO exam_periods (period_name) VALUES (?)", 
            [exam_period]
        );
        exam_period_id = insertResult.insertId;
        }

        const instructorRows = await connection.query("SELECT id FROM instructors WHERE id = ?", [instructorId]);
        if (instructorRows.length === 0) {
            await connection.query(
                "INSERT INTO instructors (id, instructor_code, fullname) VALUES (?, ?, ?)",
                [instructorId, `I-${instructorId}`, instructorName]
            );
        }

        // ➤ Check or insert course by course_code
        const courseRows = await connection.query("SELECT id FROM courses WHERE course_code = ?", [course_code]);
        let course_id;
        if (courseRows.length === 0) {
            const result = await connection.query(
                "INSERT INTO courses (course_code, course_name, instructor_id, exam_period) VALUES (?, ?, ?, ?)",
                [course_code, course_name, instructorId, exam_period]
            );
            course_id = result.insertId;
        } else {
            course_id = courseRows[0].id;
        }


        // ➤ Delete old initial grades if final upload
        if (status === 'final') {
            await connection.query(`
                DELETE ig FROM initial_grades ig
                JOIN grade_uploads gu ON gu.id = ig.upload_id
                WHERE gu.course_id = ? AND gu.exam_period = ?
            `, [course_id, exam_period]);
        }

        // ➤ Insert into grade_uploads
        const uploadResult = await connection.query(
            `INSERT INTO grade_uploads 
            (course_id, instructor_id, exam_period, filename, status, number_of_grades)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [course_id, instructorId, exam_period, file.originalname, status, number_of_grades]
        );
        const upload_id = uploadResult.insertId;

        // ➤ Insert each student/grade
        for (const row of data) {
            const student_code = row['Αριθμός Μητρώου'];
            const fullname = row['Ονοματεπώνυμο'];
            const email = row['Ακαδημαϊκό E-mail'];
            const grade = parseInt(row['Βαθμολογία'], 10);

            // Ensure student exists
            const studentRows = await connection.query("SELECT id FROM students WHERE student_code = ?", [student_code]);
            let student_id = studentRows.length
                ? studentRows[0].id
                : (await connection.query(
                    "INSERT INTO students (student_code, fullname, email) VALUES (?, ?, ?)",
                    [student_code, fullname, email]
                  )).insertId;

            // Insert grade
            const targetTable = status === 'final' ? 'final_grades' : 'initial_grades';
            await connection.query(
                `INSERT INTO ${targetTable} 
                 (upload_id, student_id, student_name, student_email, exam_period, grade, exam_period_id)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [upload_id, student_id, fullname, email, exam_period, grade, exam_period_id]
            );
        }

        connection.release();
        fs.unlinkSync(file.path); // Clean up uploaded file

        return res.status(201).json({ message: `Grades (${status}) uploaded successfully.` });
    } catch (err) {
        console.error(" Error in postGrades:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
}

module.exports = { postGrades };

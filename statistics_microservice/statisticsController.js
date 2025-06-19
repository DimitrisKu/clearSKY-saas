const pool = require('./db');

async function getCourseGradeDistribution(req, res) {
  const courseId = req.params.courseId;
  const examPeriod = req.query.exam_period;
  const institution = req.query.institution;

  if (!courseId) {
    return res.status(400).json({ error: "Missing courseId" });
  }

  try {
    const connection = await pool.getConnection();

    let query = `
      SELECT grade, count
      FROM grade_distribution
      WHERE course_id = ?
        AND status = 'final'
    `;

    const params = [courseId];

    if (examPeriod) {
      query += ` AND exam_period = ?`;
      params.push(examPeriod);
    }

    if (institution) {
      query += ` AND institution = ?`;
      params.push(institution);
    }

    query += ` ORDER BY grade ASC`;

    const results = await connection.query(query, params);
    connection.release();

    return res.json({
      courseId,
      examPeriod: examPeriod || null,
      institution: institution || null,
      statistics: results
    });

  } catch (err) {
    console.error("Database error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}


async function getPersonalStatistics(req, res) {
  const studentId = req.params.studentId;
  const examPeriod = req.query.exam_period;

  if (!studentId) {
    return res.status(400).json({ error: "Missing studentId" });
  }

  try {
    const connection = await pool.getConnection();

    let query = `
      SELECT 
        c.course_code,
        c.course_name,
        f.exam_period,
        f.grade AS my_grade
      FROM final_grades f
      JOIN grade_uploads u ON f.upload_id = u.id
      JOIN courses c ON u.course_id = c.id
      WHERE f.student_id = ?
    `;

    const params = [studentId];

    if (examPeriod) {
      query += ` AND f.exam_period = ?`;
      params.push(examPeriod);
    }

    query += ` ORDER BY f.exam_period ASC`;

    const results = await connection.query(query, params);
    connection.release();

    return res.json({
      studentId,
      examPeriod: examPeriod || null,
      statistics: results
    });

  } catch (err) {
    console.error("Database error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}



module.exports = {
   getCourseGradeDistribution ,
   getPersonalStatistics
  };

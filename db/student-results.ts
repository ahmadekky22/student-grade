type StudentResultRow = {
  university_number: string;
  full_name: string;
  mark: number;
  max_mark: number;
  course_name: string;
};

export type PublicCourseResult = {
  mark: number;
  maxMark: number;
  courseName: string;
};

export type PublicStudentResult = {
  universityNumber: string;
  name: string;
  courses: PublicCourseResult[];
};

export async function findStudentResults(
  universityNumber: string,
): Promise<PublicStudentResult | null> {
  const { env } = await import("cloudflare:workers");

  if (!env.DB) {
    throw new Error("The results database is unavailable.");
  }

  const queryResult = await env.DB.prepare(
    "SELECT university_number, full_name, mark, max_mark, course_name " +
      "FROM student_results " +
      "WHERE university_number = ? AND active = 1 " +
      "ORDER BY course_name ASC",
  )
    .bind(universityNumber)
    .all<StudentResultRow>();

  const rows = queryResult.results;

  if (!rows.length) return null;

  return {
    universityNumber: rows[0].university_number,
    name: rows[0].full_name,
    courses: rows.map((row) => ({
      mark: row.mark,
      maxMark: row.max_mark,
      courseName: row.course_name,
    })),
  };
}

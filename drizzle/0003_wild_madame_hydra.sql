DROP INDEX `student_results_university_number_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `student_results_student_course_unique` ON `student_results` (`university_number`,`course_name`);
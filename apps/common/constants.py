"""Project-wide constants."""

ROLE_SUPER_ADMIN = 'super_admin'
ROLE_ADMIN = 'admin'
ROLE_INSTRUCTOR = 'instructor'
ROLE_STUDENT = 'student'

USER_ROLES = (
    (ROLE_SUPER_ADMIN, 'Super Admin'),
    (ROLE_ADMIN, 'Admin'),
    (ROLE_INSTRUCTOR, 'Instructor'),
    (ROLE_STUDENT, 'Student'),
)

COURSE_STATUS_DRAFT = 'draft'
COURSE_STATUS_PUBLISHED = 'published'
COURSE_STATUS_ARCHIVED = 'archived'

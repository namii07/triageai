-- Recreate a super admin account for the TriageAI grievance portal.
-- Requires the pgcrypto extension for bcrypt-style password hashing.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (name, email, password, role, department, "createdAt", "updatedAt")
VALUES (
  'Super Admin',
  'admin@gov.in',
  crypt('admin123', gen_salt('bf', 12)),
  'super_admin',
  'All',
  NOW(),
  NOW()
)
ON CONFLICT (email)
DO UPDATE SET
  name       = EXCLUDED.name,
  password   = EXCLUDED.password,
  role       = EXCLUDED.role,
  department = EXCLUDED.department,
  "updatedAt" = NOW();

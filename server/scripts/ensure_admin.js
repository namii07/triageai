const { sequelize } = require('../config/db');

async function main() {
  // Ensure pgcrypto exists (for gen_random_uuid)
  await sequelize.query('CREATE EXTENSION IF NOT EXISTS pgcrypto;');

  const name = 'Government Admin';
  const email = 'admin@gov.in';
  const passwordHash = '$2b$12$KHQ3xDzkyh32H4Umoi2H7uNXQKqRnZpwBDk3RdSTBqCgcE4Vamjhq'; // Admin@1234
  const role = 'super_admin';
  const department = 'All';

  const upsertSql = `
    INSERT INTO users (id, name, email, password, role, department, "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
    ON CONFLICT (email)
    DO UPDATE SET
      name       = EXCLUDED.name,
      password   = EXCLUDED.password,
      role       = EXCLUDED.role,
      department = EXCLUDED.department,
      "updatedAt" = NOW();
  `;

  await sequelize.query(upsertSql, {
    bind: [name, email, passwordHash, role, department]
  });

  const [rows] = await sequelize.query(
    'SELECT id, email, role, department, "createdAt", "updatedAt" FROM users WHERE email = $1',
    { bind: [email] }
  );

  console.log(JSON.stringify(rows, null, 2));
}

main()
  .then(() => sequelize.close())
  .catch((err) => {
    console.error(err);
    sequelize.close().finally(() => process.exit(1));
  });


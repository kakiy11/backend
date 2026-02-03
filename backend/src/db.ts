import { Pool } from "pg";

const pool = new Pool({
  user: "admin",
  password: "admin",
  database: "postgres",
  host: "localhost",
  // host: '127.0.0.1',
  port: 5432,
});

const createTable = async () => {
  const queryCommand = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    `;
  try {
    await pool.query(queryCommand);
    console.log("users таблица создана");
  } catch (e) {
    console.log("тут--->", e);
  }
};

createTable();
export { pool };
export { createTable };
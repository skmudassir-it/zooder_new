import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

// Connection pools for both databases
const apiPool = mysql.createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_API_USER,
  password: process.env.DB_API_PASS,
  database: process.env.DB_API_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
});

const filesPool = mysql.createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_FILES_USER,
  password: process.env.DB_FILES_PASS,
  database: process.env.DB_FILES_NAME,
  waitForConnections: true,
  connectionLimit: 5,
  charset: "utf8mb4",
});

export { apiPool, filesPool };

import pool from "./config/db.js";

try {
        const connection = await pool.getConnection();
    console.log("connected to mysql successfully");
    connection.release();
    process.exit(0);
} catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
}
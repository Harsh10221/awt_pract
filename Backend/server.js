import express from "express";
import pool from "./config/db.js";

const app = express();
app.use(express.json());

const PORT = 3000;

app.get('/api/todos', async (req, res) => {
  try {
    const [result] = await pool.execute('SELECT * FROM todos');
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
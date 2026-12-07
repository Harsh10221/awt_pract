import express from "express";
import bcrypt from "bcrypt";

import pool from "./config/db.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = 3000;

//authentication

app.post('/api/user/registration', async (req, res) => {
  try {

    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;

    const [responseFromDB] = await pool.execute(
      'SELECT email From user WHERE email = ?',
      [email]
    )

    if (responseFromDB.length == 1) {
      return res.status(400).json({ error: "Email already exist" });
    }

    const pass = await bcrypt.hash(password,10);

    const [result] = await pool.execute(
      'INSERT INTO user (name,email,password) VALUES (?,?,?)',
      [name, email, pass]
    )

    return res.status(200).json({ message: "Registration successfull" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }




})

app.post('/api/user/login', async (req, res) => {
  try {

    const email = req.body.email;
    const password = req.body.password;

    const [responseFromDB] = await pool.execute(
      'SELECT email,password From user WHERE email = ?',
      [email]
    )

    if (responseFromDB.length == 0) {
      return res.status(400).json({ error: "Email does not exist" });
    }

    console.log(password);
    console.log(responseFromDB[0].password);
    const pass = await bcrypt.compare(password,responseFromDB[0].password);

    if(pass == true){
      return res.status(200).json({message:"Login success"});
    }

    return res.status(200).json({ message: "Registration successfull" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }




})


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
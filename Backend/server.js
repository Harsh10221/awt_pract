import express from "express";
import bcrypt from "bcrypt";
import cookieParser from "cookie-parser";
import cors from "cors";

import pool from "./config/db.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: process.env.CORS_URL,
  credentials: true
}))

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

    const pass = await bcrypt.hash(password, 10);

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
      'SELECT email,password,id From user WHERE email = ?',
      [email]
    )

    if (responseFromDB.length == 0) {
      return res.status(400).json({ error: "Email does not exist" });
    }

    // console.log(password);
    // console.log(responseFromDB[0].password);
    const pass = await bcrypt.compare(password, responseFromDB[0].password);
    
    if (pass == true) {
      const sessionId = crypto.randomUUID();
      console.log("I am here")
      
      // console.log(sessionId);
      // console.log(responseFromDB[0]);
      
      await pool.execute(
        'INSERT INTO sessions (session_id,user_id,expires_at) VALUES (?,?, NOW() + INTERVAL 1 DAY)',
        [sessionId, responseFromDB[0].id]
      )

      return res.cookie('session_id', sessionId,{
        httpOnly: true,
        secure: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite:"none"
      }).status(200).json({ message: "Login success" });
    }

    return res.status(400).json({ message: "Password is incorrect" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }




})

// todos

app.post('/api/create/todo', async (req,res)=>{
    try {
      // console.log(req.cookies);        
      const session_id = req.cookies.session_id;
      const title = req.body.todo;
      console.log(session_id);        
        
        const [results] = await pool.execute('SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > NOW()',
          [session_id]
        )
        
        if(results.length == 0){
            res.status(403).json({'message':'No session found, please login again'})
        }
        console.log(title);
        console.log(results[0].user_id);
        
        
        const [resultTodos] = await pool.execute('INSERT INTO todos (user_id,title,completed,created_at) VALUES (?,?,?,NOW ())',
             [results[0].user_id,title,false]
        )

        res.status(200).json({'message':"Success"})
    
        
    
    } catch (error) {
       res.status(500).json({'message':error.message}) 
    }


})

//should be get request
app.get('/api/get/todos', async (req,res)=>{
  // {
//                 "id": 3,
//                 "user_id": 8,
//                 "title": "Buy vegitables",
//                 "completed": 0,
//                 "created_at": "2026-12-07T11:32:32.000Z"
//             },
    try {
      // console.log(req.cookies);        
      const session_id = req.cookies.session_id;
      // const title = req.body.title;
      console.log(session_id);        
        
        const [results] = await pool.execute('SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > NOW()',
          [session_id]
        )
        
        if(results.length == 0){
            res.status(403).json({'message':'No session found, please login again'})
        }
        // console.log(title);
        console.log(results[0].user_id);
        
        
        const [resultTodos] = await pool.execute('SELECT * FROM todos WHERE user_id = ?',
            [results[0].user_id]
        )

        res.status(200).json(resultTodos)
    
        
    
    } catch (error) {
       res.status(500).json({'message':error.message}) 
    }


})


app.delete('/api/delete/todo/:id', async (req,res)=>{
    try {
      // console.log(req.cookies);        
      const session_id = req.cookies.session_id;
      const todoId = req.params.id;
      // const title = req.body.title;
      console.log("This is todo ID",todoId);        
        
        const [results] = await pool.execute('SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > NOW()',
          [session_id]
        )
        
        if(results.length == 0){
            res.status(403).json({'message':'No session found, please login again'})
        }
        // console.log(title);
        console.log(results[0].user_id);
        
        
        const [resultTodos] = await pool.execute('DELETE FROM todos WHERE id = ?',
             [todoId]
        )

        res.status(200).json({'message':"Success"})
    
        
    
    } catch (error) {
       res.status(500).json({'message':error.message}) 
    }


})


app.patch('/api/update/todo/:id', async (req,res)=>{
    try {
      // console.log(req.cookies);        
      const session_id = req.cookies.session_id;
      const todoId = req.params.id;
      // const title = req.body.title;
      // console.log(session_id);        
        
        const [results] = await pool.execute('SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > NOW()',
          [session_id]
        )
        
        if(results.length == 0){
            res.status(403).json({'message':'No session found, please login again'})
        }
        // console.log(title);
        // console.log(results[0].user_id);
        
        
        const [resultTodos] = await pool.execute('UPDATE todos SET completed = NOT completed WHERE id = ?',
             [todoId]
        )

        res.status(200).json({'message':"Success"})
    
        
    
    } catch (error) {
       res.status(500).json({'message':error.message}) 
    }


})


app.patch('/api/update/content', async (req,res)=>{
    try {
      // console.log(req.cookies);        
      const session_id = req.cookies.session_id;
      const todoId = req.body.todoId;
      const title = req.body.title;
      // console.log(session_id);        
        
      
      console.log(title);
        const [results] = await pool.execute('SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > NOW()',
          [session_id]
        )
        
        if(results.length == 0){
            res.status(403).json({'message':'No session found, please login again'})
        }
        // console.log(results[0].user_id);
        
        
        const [resultTodos] = await pool.execute('UPDATE todos SET title = ? WHERE id = ?',
             [title,todoId]
        )

        res.status(200).json({'message':"Success"})
    
        
    
    } catch (error) {
       res.status(500).json({'message':error.message}) 
    }


})







app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
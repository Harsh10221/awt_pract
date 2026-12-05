import pool from "./config/db.js";

try {
  const callMethod  = ()  =>  {
    const [result] = pool.execute('INSERT INTO todos (title, completed) VALUES (?, ?)',
  ['dsa', false]);

  }
  console.log(result);
  
} catch (error) {
    console.error(error);
}

export default callMethod;


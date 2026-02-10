const db = require("../config/db");

const createMovie = async ({ title, duration, imdb_rating }) => {
  try {
    const sql = `
      INSERT INTO movies (title, duration, imdb_rating)
      VALUES (?, ?, ?)
    `;

    const [result] = await db.promise().execute(sql, [
      title,
      duration,
      imdb_rating
    ]);

    return result.insertId;

  } catch (err) {
    console.error("Model Error:", err);
    throw err; 
  }
};

const getMovies = async () => {
  try {
    const sql = `
      SELECT id, title, duration, imdb_rating
      FROM movies
      ORDER BY id DESC
    `;
    const [rows] = await db.promise().query(sql);
    return rows;
  } catch (err) {
    console.error("Model Error:", err);
    throw err;
  }
};

const getMovieById=async(id)=>{
try{
    const sql=`
    Select id,title,duration ,imdb_rating
    From movies 
    where id=?
     `;
     const [rows]=await db.promise().query(sql,[id]);
     return rows[0] || null;
}catch(err){
  console.error("model error",err);
  throw err;
}
}

const deleteMovieById=async(id)=>{
    try{
        const sql=`
        Delete from movies 
        where id=?
        `;
 
    const [result]=await db.promise().execute(sql,[id]);
    return result.affectedRows;
       }catch(err){
           console.log("model error :", err)
           throw err;
       }
};

const updateMovieById= async(id,{title,duration,imdb_rating})=>{
    try{
 const sql=`
 UPDATE movies
 SET title =?, duration =?, imdb_rating=?
 where id=?
 
 `;
 const [result]= await db.promise().execute(sql,[
    title,
    duration,
    imdb_rating,
    id
 ]);
 return  result.affectedRows;

}catch(err){
    console.error("model error",err)
    throw err;
}
};
module.exports = {
  createMovie,
  getMovies,
  getMovieById,
  deleteMovieById,
  updateMovieById
};

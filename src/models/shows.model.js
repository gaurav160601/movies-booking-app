const db = require("../config/db");

const createShow = async ({ movie_id, show_time }) => {
  const connection = await db.promise().getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.execute(
      `INSERT INTO shows (movie_id, show_time)
       VALUES (?, ?)`,
      [movie_id, show_time]
    );
    const showId = result.insertId;

    await connection.execute(
      `INSERT INTO show_seats_mapping (show_id, seat_id)
       SELECT ?, seat_id FROM seats`,
      [showId]
    );

    await connection.commit();
    return showId;
  } catch (err) {
    await connection.rollback();
    console.error("Show Model ERROR:", err);
    throw err;
  } finally {
    connection.release();
  }
};

const getShowsByMovieId=async(movieId)=>{
    try{
        const sql=`
        select show_id,show_time,created_at,updated_at
        from shows 
        where movie_id=?
        order by show_time ASC
        `;

    const [rows]=await db.promise().execute(sql,[movieId]);
    return rows;
}catch(err){
    console.error("Show Model ERROR", err);
    throw err;
}


    };


const getShowById=async(showId)=>{
    try{
        const sql=`
        select show_id ,movie_id,show_time,created_at,updated_at
        from shows
        where show_id=?
        `;
        const [rows]=await db.promise().execute(sql,[showId]);
        return rows[0] || null;
    }catch(err){
        console.error("Show model error", err)
        throw err;
    }
};

const updateShowById=async(showId,{movie_id,show_time})=>{
    try{
        const sql=`
        update shows set movie_id=?, show_time=?
        where show_id =?
        `;
        const [result]= await db.promise().execute(sql,[
            movie_id,
            show_time,
            showId 
        ]);
        return result.affectedRows;
    }catch(err){
        console.error("Show Model Error",err);
        throw err;
    }
};
const deleteShowById= async (showId)=>{
    try{
        const sql=`
        DELETE FROM shows WHERE show_id=?
        `;
        const [result]= await db.promise().execute(sql,[showId]);
        return result.affectedRows;
    }catch(err){
        console.error("SHOW model Erro", err);
        throw err;
    }
};


module.exports={
    createShow,
    getShowsByMovieId,
    getShowById,
    updateShowById,
    deleteShowById
};

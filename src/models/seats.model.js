const db=require("../config/db");

const getSeatsByShowId=async(showId)=>{
    try{
        const sql=`
        SELECT
        show_seats_mapping.id As mapping_id,
        show_seats_mapping.show_seat_status,
        seats.seat_id,
        seats.seat_number,
        seats.seat_type,
        seats.seat_price,
        shows.show_id,
        shows.show_time,
        movies.id As movie_id,
        movies.title As movie_title
        From show_seats_mapping
        JOIN seats ON show_seats_mapping.seat_id=seats.seat_id
        JOIN shows ON show_seats_mapping.show_id=shows.show_id
        JOIN movies ON shows.movie_id=movies.id
        where show_seats_mapping.show_id=?
        order by seats.seat_number  ASC 
        `
        const [rows]= await db.promise().execute(sql,[
            showId
        ]);
                 return rows;

    }catch(err){
           console.error("Seat Model Error:" , err);
           throw err;
    }
}

module.exports={
    getSeatsByShowId
};
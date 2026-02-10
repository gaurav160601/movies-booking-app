const Seat=require("../models/seats.model");

const getSeatsByShowId=async(req,res)=>{
    try{
        const {showId}=req.params;
          if (!showId || isNaN(showId)) {
      return res.status(400).json({ message: "Invalid showId" });
    }
        const seats= await Seat.getSeatsByShowId(showId);
        res.status(200).json(seats);
    }catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal Error"
        });
    }
};


module.exports={
    getSeatsByShowId
}
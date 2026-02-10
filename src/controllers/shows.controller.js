const Show =require("../models/shows.model");


const createShow=async(req,res)=>{
    try{
        const {movie_id, show_time}=req.body;

        if(!movie_id || !show_time){
            return res.status(400).json({
                message:"movie_id and show_time are required"
            });
        }
        const showId = await Show.createShow({ movie_id, show_time });
        res.status(201).json({
            message:"Show Created",
            showId
        });
    }catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal Error"
        });
    }
};

const getShowsByMovieId=async (req,res)=>{
    try{
        const {movieId}=req.params;
        const shows=await Show.getShowsByMovieId(movieId);
        res.status(200).json(shows)
    }catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal Error"
        });
    }
};

const getShowById= async(req,res)=>{
try{
    const {showId}=req.params;
    const show= await Show.getShowById(showId);
    if(!show){
        return res.status(400).json({
            message:"NO Show Found"
        });
          }
        res.status(200).json(show);
    }catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal Error "
        });
  
}
}

const updateShowById=async(req, res)=>{
    try{
        const {showId}=req.params;
        const {movie_id,show_time}=req.body;

        if(!movie_id || !show_time){
            return res.status(400).json({
                message:"movie_id and show_time are required"
            })
        }
        const affected=await Show.updateShowById(showId, {movie_id,show_time});
        if(affected==0){
            return res.status(404).json({
                message:"Show Not Found"
            });
        }
        res.status(200).json({
            message:"Show Updated"
        })
    }catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal ERROR"
        });
}
};

const deleteMovieById= async(req,res)=>{
    try{
        const {showId}=req.params;
        const affected=await Show.deleteShowById(showId);

        if(affected==0){
        return res.status(404).json({
            message:"Show Not Found"
        })    ;
        }
    res.status(200).json({
        message: " Show Deleted"
    });
    
    }catch(err){
         console.log(err);
         res.status(500).json({
            message:"Internal Error"
         });
    }
};

module.exports={
    createShow,
    getShowsByMovieId,
    getShowById,
    updateShowById,
    deleteMovieById
}

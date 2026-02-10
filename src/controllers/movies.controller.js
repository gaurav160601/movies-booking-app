const Movie = require("../models/movies.model");
const { client, ensureConnected } = require("../config/redis");


const createMovie=async(req,res)=>{
    try{
        const {title,duration,imdb_rating}=req.body;

        if(!title || ! duration || ! imdb_rating){
            return res.status(400).json({
                message:"title, duration and imdb_rating are required"
            });
        };

        const movieId=await Movie.createMovie({
            title,
            duration,
            imdb_rating
        });
        res.status(201).json({
            message:"Movie Created",
            movieId
        });
    }catch(err){
        console.log(err); 
        res.status(500).json({
            message:"Internal Error"
        });

    };
}

const getMovies = async (req, res) => {
  try {
    await ensureConnected();
    const cacheKey = "movies:all";

    const cached = await client.get(cacheKey);
    if (cached) {
      return res.status(200).json(JSON.parse(cached));
    }

    const movies = await Movie.getMovies();

    const ttl = Number(process.env.REDIS_TTL || 300);
    await client.setEx(cacheKey, ttl, JSON.stringify(movies));

    res.status(200).json(movies);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Error" });
  }
};


const getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureConnected();

    const cacheKey = `movies:${id}`;

    const cached = await client.get(cacheKey);
    if (cached) {
      return res.status(200).json(JSON.parse(cached));
    }

    const movie = await Movie.getMovieById(id);

    if (!movie) {
      return res.status(404).json({ message: "Movie not found" });
    }

    const ttl = Number(process.env.REDIS_TTL || 300);
    await client.setEx(cacheKey, ttl, JSON.stringify(movie));

    res.status(200).json(movie);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Error" });
  }
};



const deleteMovieById=async(req,res)=>{
    try{
        const {id}=req.params;
        const affected=await Movie.deleteMovieById(id);

        if(affected==0){
            return res.status(404).json({
                message : "Movie not found"
            })
            }
            res.status(200).json({
                message: "Movie Deleted"
            });
        
    }catch(err){
        res.status(500).json({
            message :"Internal Error"
        });
    }
}

const updateMovieById=async(req ,res)=>{
    try{
        const {id}=req.params;
        const{title,duration,imdb_rating}=req.body;
        if(!title || !duration || !imdb_rating){
            return res.status(400).json({
                message:"title, duration and imdb_rating are required"
            });
        }
const affected = await Movie.updateMovieById(id,{
    title,
    duration,
    imdb_rating
    });
if(affected==0){
    return res.status(404).json({
        message:" Movie not found"
    });
   
}
 res.status(200).json({
    message:"Movie Updated "
 });
    }catch(err){
           console.log(err);
           res.status(500).json({
            message:"Internal Error"
           });
    }
};



module.exports={
    createMovie,
    getMovies,
    getMovieById,
    deleteMovieById,
    updateMovieById
};
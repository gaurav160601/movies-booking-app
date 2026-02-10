const express=require("express");
const movieController=require("../controllers/movies.controller");
const router=express.Router();

router.post("/",movieController.createMovie);
router.get("/", movieController.getMovies);
router.get("/:id",movieController.getMovieById)
router.delete("/:id",movieController.deleteMovieById)
router.put("/:id",movieController.updateMovieById)
module.exports = router;

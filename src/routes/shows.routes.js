const express=require("express");
const showController=require("../controllers/shows.controller");
const router=express.Router();


router.post("/",showController.createShow);
router.get("/:movieId",showController.getShowsByMovieId);
router.get("/show/:showId",showController.getShowById);
router.put("/:showId",showController.updateShowById);
router.delete("/show/:showId",showController.deleteMovieById);

module.exports=router;

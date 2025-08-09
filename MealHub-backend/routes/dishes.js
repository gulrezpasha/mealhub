const express = require("express");
const router = express.Router();
const upload = require('../middleware/upload');
const {
  addDish,
  getDishesOfCounter,
  getAllDishes,
  getDishById,
  updateDish,
  deleteDish,
} = require("../controllers/dish");
const { checkRole } = require("../middleware/permissions");
const { ROLE } = require("../constants");


// router.get("/", getDishesOfCounter);

// router.get("/", getAllDishes);


router.get("/", (req, res, next) => {
  //  console.log("GET /dish called with query:", req.query);
  if (req.query.counterId) {
    //  console.log("counterId detected:", req.query.counterId);
    return getDishesOfCounter(req, res, next);
  }
  return getAllDishes(req, res, next);
});


router.use(checkRole(ROLE.Merchant));


router.post("/", upload.single('image'), addDish);

router.get("/:id", getDishById);

router.patch("/:id", updateDish);

router.delete("/:id", deleteDish);

module.exports = router;

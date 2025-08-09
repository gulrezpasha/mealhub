const Dish = require("../models/dish");
const User = require("../models/user");

async function addDish(req, res) {
  try {
    console.log(req.body);
    const { name, description, price, counter, inStock, rating, category, image } = req.body;

    if (!name || !price || !counter || !image) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const dish = new Dish({
      name,
      description,
      price,
      counter,
      image, // use image from req.body
      inStock: inStock ?? true,
      rating: rating ?? 0,
      category: category ?? "Veg",
    });

    await dish.save();
    res.status(201).json({ message: "Dish added", dish });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getDishesOfCounter(req, res){
  try {
    // console.log("Inside getDishesOfCounter")
    const {counterId} = req.query;
    // console.log("Querying dishes for counter:", req.query.counterId);
    // const dishes = await Dish.find({counter: counterId}).populate('counter');
    // console.log("Dishes found:", dishes);
    const dishes = await Dish.find({ counter: req.query.counterId });
// console.log("Dishes found:", dishes);

    const validDishes = dishes.filter(dish => dish !== null);
    res.json(validDishes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function getAllDishes(req, res){
  try {
    const dish = await Dish.find();
    if (!dish) return res.status(404).json({ error: "Dish not found" });
    res.json(dish);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function getDishById(req, res){
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) return res.status(404).json({ error: "Dish not found" });
    res.json(dish);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function updateDish(req, res){
  try {
    const dish = await Dish.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!dish) return res.status(404).json({ error: "Dish not found" });
    res.json(dish);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


async function deleteDish(req, res) {
  try {
    const dish = await Dish.findByIdAndDelete(req.params.id);
    if (!dish) return res.status(404).json({ error: "Dish not found" });

    await User.updateMany(
      { "cart.dish": req.params.id },
      { $pull: { cart: { dish: req.params.id } } }
    );

    await User.updateMany(
      { "cart.dish": null },
      { $pull: { cart: { dish: null } } }
    );

    res.status(200).json({ message: "Dish and references in carts deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}


module.exports = {
    addDish, 
    getDishesOfCounter,
    getAllDishes,
    getDishById,
    updateDish,
    deleteDish
};

import React, { useState } from "react";
import axios from "axios";

const AddDishModal = ({ counterId, onClose }) => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [inStock, setInStock] = useState(true);
  const [rating, setRating] = useState(4.5);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const uploadToCloudinary = async (file) => {
    const cloudinaryData = new FormData();
    cloudinaryData.append("file", file);
    cloudinaryData.append("upload_preset", "mealhub");
    cloudinaryData.append("cloud_name", "dgqwcvjp1");

    const res = await axios.post("https://api.cloudinary.com/v1_1/dgqwcvjp1/image/upload", cloudinaryData);
    return res.data.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = "https://images.pexels.com/photos/257816/pexels-photo-257816.jpeg?auto=compress&cs=tinysrgb&w=600";

      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }

      const newDish = {
        name,
        
        price,
        category,
        inStock,
        rating,
        counter: counterId,
        image: imageUrl,
      };
     

      const token = localStorage.getItem("token");
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/dish`, newDish, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 201) {
        alert("Dish added successfully!");
        onClose();
      } else {
        throw new Error("Failed to add dish");
      }
    } catch (error) {
      console.error("Error adding dish:", error);
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-md shadow-md p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4 text-center text-neutral-800">Add New Dish</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Dish Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-amber-500"
          />

          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-amber-500"
          />

          <input
            type="text"
            placeholder="Category (e.g., Dessert, Beverage)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-amber-500"
          />

          <input
            type="number"
            step="0.1"
            max="5"
            min="0"
            placeholder="Rating"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-amber-500"
          />

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="accent-amber-600"
            />
            In Stock
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
            className="w-full"
          />

          <div className="flex justify-between mt-6">
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded"
            >
              {loading ? "Adding..." : "Add Dish"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="bg-neutral-500 hover:bg-neutral-600 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDishModal;


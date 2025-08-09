const Counter = require("../models/counter");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

async function addCounter(req, res) {
  try {
    // ✅ Ensure at least one merchant is provided
    if (!req.body.merchants || req.body.merchants.length === 0) {
      return res.status(400).json({ error: "A counter must have at least one merchant." });
    }

    let imageUrl = "";

    // ✅ Upload image to Cloudinary if file is present
    if (req.file) {
      const streamUpload = (req) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "counters" },
            (error, result) => {
              if (result) {
                resolve(result);
              } else {
                reject(error);
              }
            }
          );
          streamifier.createReadStream(req.file.buffer).pipe(stream);
        });
      };

      const result = await streamUpload(req);
      imageUrl = result.secure_url;
    }

    // ✅ Create the counter with the image URL
    const counter = new Counter({
      ...req.body,
      image: imageUrl,
    });

    await counter.save();
    res.status(201).json(counter);
  } catch (error) {
    console.error("Error adding counter:", error.message);
    res.status(400).json({ error: error.message });
  }
}
async function getCounters(req, res) {

  try {
    const counters = await Counter.find().populate({
      path: 'merchants',
      select: 'name',
    });
    // console.log("Counters found:", counters.length);
    res.status(200).json(counters);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
}

async function getCounterById(req, res) {
  try {
    const counter = await Counter.findById(req.params.id).populate("merchants");
    if (!counter) return res.status(404).json({ error: "Counter not found" });
    res.status(200).json(counter);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function updateCounter(req, res) {
  try {
    let updatedData = { ...req.body };

    // ✅ If a new image file is uploaded, upload it to Cloudinary
    if (req.file) {
      const streamUpload = (req) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "counters" },
            (error, result) => {
              if (result) {
                resolve(result);
              } else {
                reject(error);
              }
            }
          );
          streamifier.createReadStream(req.file.buffer).pipe(stream);
        });
      };

      const result = await streamUpload(req);
      updatedData.image = result.secure_url;
    }

    // ✅ Update the counter with new data (and image if uploaded)
    const counter = await Counter.findByIdAndUpdate(req.params.id, updatedData, {
      new: true,
      runValidators: true,
    });

    if (!counter) return res.status(404).json({ error: "Counter not found" });

    res.status(200).json(counter);
  } catch (error) {
    console.error("Error updating counter:", error.message);
    res.status(400).json({ error: error.message });
  }
}

async function deleteCounter(req, res) {
  try {
    const counter = await Counter.findByIdAndDelete(req.params.id);
    if (!counter) return res.status(404).json({ error: "Counter not found" });
    res.json({ message: "Counter deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
async function fetchMerchantsOfCounter(req, res) {
  try {
    const { counterId } = req.params;
    const counter = await Counter.findById(counterId)
      .populate('merchants', '-password -cart');

    if (!counter) {
      return res.status(404).json({
        success: false,
        message: 'Counter not found'
      });
    }

    res.status(200).json({ data: counter.merchants });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

async function fetchCountersOfMerchant(req, res) {
  try {
    const merchantId = req.user._id;
    const counters = await Counter.find({ merchants: merchantId });
    res.status(200).json(counters);
  } catch (error) {
    console.error('Error fetching counters:', error);
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  addCounter,
  getCounters,
  getCounterById,
  updateCounter,
  deleteCounter,
  fetchMerchantsOfCounter,
  fetchCountersOfMerchant,
};

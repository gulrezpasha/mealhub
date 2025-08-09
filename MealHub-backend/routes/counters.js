const express = require("express");
const router = express.Router();
const Counter = require("../models/counter");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const authenticateToken = require("../middleware/auth.js");

// router.get("/", authenticateToken, getCounters);

const {
  addCounter,
  getCounters,
  getCounterById,
  updateCounter,
  deleteCounter,
  fetchMerchantsOfCounter,
  fetchCountersOfMerchant,
} = require("../controllers/counter");

router.use(authenticateToken);
const { checkRole } = require("../middleware/permissions");

const { ROLE } = require("../constants");

router.get("/",getCounters);


router.get('/merchants/:counterId', fetchMerchantsOfCounter);

router.get('/merchant/counter',checkRole(ROLE.Merchant), fetchCountersOfMerchant);

router.get("/:id", getCounterById);
// router.patch("/:id", checkRole(ROLE.Admin, ROLE.Merchant) ,updateCounter);

router.patch("/:id", checkRole(ROLE.Admin, ROLE.Merchant), upload.single("image"), updateCounter);


router.use(checkRole(ROLE.Admin));

router.post("/", upload.single("image"), addCounter);

router.delete("/:id", deleteCounter);

module.exports = router;

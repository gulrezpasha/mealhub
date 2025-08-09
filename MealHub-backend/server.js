// require('dotenv').config();

// const express = require('express');
// require('./config/connection')
// const cors = require('cors')

// const app = express();

// app.use(express.json());
// // app.use(cors());

// app.use(cors({
//     origin: "https://cafeteria-woad-seven.vercel.app", // your Vercel frontend URL
//     methods: "GET,POST,PUT,DELETE",
//     credentials: true
// }));



// const userAuthRoutes = require("./routes/auth");
// app.use("/auth", userAuthRoutes);

// const userRoutes = require('./routes/users');
// const counterRoutes = require('./routes/counters');
// const dishRoutes = require('./routes/dishes');
// const cartRoutes = require('./routes/cart');
// const authenticateToken = require('./middleware/auth');

// app.use(authenticateToken);
// app.use('/user', userRoutes);
// app.use('/counter', counterRoutes);
// app.use('/dish', dishRoutes);
// app.use('/cart', cartRoutes);


// const paymentRoutes = require('./routes/payment');
// app.use('/api/payment', paymentRoutes);

// const PORT = process.env.PORT ||5001;

// app.listen(PORT, ()=>{
//     console.log(`Server is running at port ${PORT}`);
    
// })


require('dotenv').config();
const express = require('express');
require('./config/connection');
const cors = require('cors');

const app = express();

app.use(express.json());

// ✅ CORS setup for your Vercel frontend
app.use(cors({
    origin: "https://cafeteria-woad-seven.vercel.app", // frontend URL
    methods: "GET,POST,PUT,DELETE",
    credentials: true
}));

// --- Public Routes ---
const userAuthRoutes = require("./routes/auth");
app.use("/auth", userAuthRoutes);

// --- Protected Routes ---
const authenticateToken = require('./middleware/auth');
const userRoutes = require('./routes/users');
const counterRoutes = require('./routes/counters');
const dishRoutes = require('./routes/dishes');
const cartRoutes = require('./routes/cart');
const paymentRoutes = require('./routes/payment');

app.use('/user', authenticateToken, userRoutes);
app.use('/counter', authenticateToken, counterRoutes);
app.use('/dish', authenticateToken, dishRoutes);
app.use('/cart', authenticateToken, cartRoutes);
app.use('/api/payment', authenticateToken, paymentRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server is running at port ${PORT}`);
});

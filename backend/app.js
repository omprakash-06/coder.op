require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();
app.set("trust proxy", 1);
const connectDB = require("./src/config/db");

const authroute = require("./src/routes/authRoute");
const sellerRoute = require("./src/routes/sellerRoute");
const productRoute = require("./src/routes/productRoute");
const categoryRoute = require("./src/routes/categoryRoute");
const buyerRoute = require("./src/routes/buyerRoute");
const adminRoute = require("./src/routes/adminRoute");
const orderRoute = require("./src/routes/orderRoute");


app.use(cookieParser());
app.use(express.json());
app.use(cors({
    origin:process.env.FRONTEND_URL,
    methods :["GET","POST","PUT","PATCH","DELETE"],
    credentials:true,
}))

connectDB();

app.use("/api/auth",authroute);
app.use("/api/seller",sellerRoute);
app.use("/api/product",productRoute);
app.use("/api/category",categoryRoute);
app.use("/api/buyer",buyerRoute);
app.use("/api/admin",adminRoute);
app.use("/api/order",orderRoute);
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.listen(3000)
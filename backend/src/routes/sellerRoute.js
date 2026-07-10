const express = require("express");

const router = express.Router();
const upload = require("../middleware/upload");
const { registerSeller, getSellerProfile, getDashboardStats , updateSellerProfile} = require("../controllers/sellerController");
const {isLoggedIn,isSeller} = require("../middleware/authMiddleware");
const {getSellerOrders,updateOrderStatus} = require("../controllers/orderController");

router.post("/apply",isLoggedIn,upload.array("documents",2),registerSeller);
router.get("/profile",isLoggedIn,getSellerProfile);
router.get("/orders",isLoggedIn, isSeller, getSellerOrders);
router.patch("/:id/status",isLoggedIn,isSeller, updateOrderStatus); 
router.get("/dashboard-stats", isLoggedIn, isSeller, getDashboardStats);
router.put("/profile", isLoggedIn, isSeller, updateSellerProfile);
module.exports = router;
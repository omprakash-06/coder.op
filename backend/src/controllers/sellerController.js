const Seller = require("../models/sellerModel");
const uploadToCloudinary = require("../utils/cloudinaryUpload");
const Product = require("../models/productModel");
const Order = require("../models/orderModel");

const registerSeller = async (req, res) => {
    try {
        const userId = req.user.id;

        const { phone, shopname } = req.body;
        const address = JSON.parse(req.body.address);

        if (!phone || !shopname || !address) {
            return res.status(400).json({
                success: false,
                message: "Phone, shopName or address are required ."
            });
        }

        // FIX: only block re-applying if there's a pending/approved application.
        // Rejected sellers should be able to re-apply.
        const existingSeller = await Seller.findOne({ userId, status: { $ne: "reject" } });
        if (existingSeller) {
            return res.status(409).json({
                success: false,
                message: "Already applied for seller."
            });
        }

        const documentUrls = [];

        for (const file of req.files) {
            const result = await uploadToCloudinary(file.buffer);
            documentUrls.push(result.secure_url);
        }

        // FIX: if a rejected application already exists, update it in place
        // instead of creating a duplicate Seller doc (userId is unique).
        const rejectedSeller = await Seller.findOne({ userId, status: "reject" });

        let seller;
        if (rejectedSeller) {
            rejectedSeller.phone = phone;
            rejectedSeller.shopname = shopname;
            rejectedSeller.address = address;
            rejectedSeller.documents = documentUrls;
            rejectedSeller.status = "pending";
            rejectedSeller.rejectionReason = null;
            seller = await rejectedSeller.save();
        } else {
            seller = await Seller.create({
                userId,
                phone,
                shopname,
                address,
                documents: documentUrls,
                status: "pending",
                razorpayAccountId: null,
            });
        }

        return res.status(201).json({
            success: true,
            message: "Application submitted. Wait for approval.",
            data: {
                sellerId: seller._id,
                shopname: seller.shopname,
                status:   seller.status,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error.",
            error:error.message,
        });
    }
};


const getSellerProfile = async (req, res) => {
  try {
    const seller = await Seller.findOne({ userId: req.user.id }).populate(
      "userId",
      "name email roles"
    );
    
    if (!seller) {
      return res.status(404).json({ success: false, message: "Seller profile not found." });
    }

    return res.status(200).json({ success: true, data: seller });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error.", error: error.message });
  }
};

// GET /seller/dashboard-stats
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;

        const seller = await Seller.findOne({ userId });
        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller profile not found."
            });
        }

        const [ordersCount, productsCount] = await Promise.all([
            Order.countDocuments({ sellerId: userId }),
            Product.countDocuments({ sellerId: userId }),
        ]);

        return res.status(200).json({
            success: true,
            data: {
                earnings: seller.earnings,
                ordersCount,
                productsCount,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error.",
            error: error.message,
        });
    }
};

const updateSellerProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { shopname, phone, address } = req.body;

        const seller = await Seller.findOne({ userId });
        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller profile not found."
            });
        }

        if (shopname) seller.shopname = shopname;
        if (phone) seller.phone = phone;
        if (address) seller.address = address;

        await seller.save();

        return res.status(200).json({
            success: true,
            message: "Shop profile updated.",
            data: seller,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error.",
            error: error.message,
        });
    }
};

module.exports = { registerSeller,getSellerProfile,getDashboardStats,updateSellerProfile };


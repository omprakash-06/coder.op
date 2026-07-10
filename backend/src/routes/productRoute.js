const express = require("express");
const router = express.Router();

const {isLoggedIn,isSeller} = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
    createProduct,
    getAllProducts,
    getMyProducts,
    getProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");


router.post("/",
    isLoggedIn, isSeller,
    upload.fields([
        { name: "thumbnail", maxCount: 1 },
        { name: "images",    maxCount: 5 },
    ]),
    createProduct
);

router.get("/",            getAllProducts);
router.get("/my-products", isLoggedIn, isSeller, getMyProducts);
router.get("/:id",         getProduct);

router.put("/:id",
    isLoggedIn, isSeller,
    upload.fields([
        { name: "thumbnail", maxCount: 1 },
        { name: "images",    maxCount: 5 },
    ]),
    updateProduct
);

router.delete("/:id", isLoggedIn, isSeller, deleteProduct);

module.exports = router;
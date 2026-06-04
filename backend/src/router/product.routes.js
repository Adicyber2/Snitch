import express from "express"
import { authenticateSeller } from "../middlewares/auth.middleware.js"
import { createProduct, getAllProducts, getSellerProducts, getProductDetails, addProductVarient,updateVariantStock } from "../controller/product.controller.js"
import { createProductValidator } from "../validators/product.validator.js"
import multer from "multer"

const upload = multer({
    storage:multer.memoryStorage(),
    limits:{
        fileSize:5*1024*1024
    }
})


const router = express.Router()

/**
 * post router for products
 * seller can create product
 */

router.post("/",authenticateSeller,upload.array("images",7),createProductValidator,createProduct)

// router.post ("/",authenticateSeller,createProduct)


/**
 * @route GET/api/products/seller
 * @description Det all products of the authenticated seller
 * @access Private (Seller only)
 */

router.get("/seller",authenticateSeller,getSellerProducts)



router.get("/",getAllProducts)



router.get("/detail/:id",getProductDetails)

router.post("/:productId/variants", authenticateSeller, upload.array("images", 7), addProductVarient)
router.put("/:productId/variants/:variantId/stock", authenticateSeller, updateVariantStock)

export default router
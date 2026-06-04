import productModel from "../models/product.model.js"
import { uploadefile } from "../services/storage.service.js"

export async function createProduct(req, res) {

    const { title, description, priceAmount, priceCurrency } = req.body
    const seller = req.user

    const images = await Promise.all(req.files.map(async (file) => {
        return await uploadefile({
            buffer: file.buffer,
            fileName: file.originalname
        })
    }))





    const product = await productModel.create({
        title,
        description,
        price: {
            amount: priceAmount,
            currency: priceCurrency || "INR",
        },
        images,
        seller: seller._id
    })

    res.status(201).json({
        message: "Product created successfully",
        success: true,
        product
    })



}

export async function getSellerProducts(req, res) {

    const seller = req.user

    const products = await productModel.find({ seller: seller._id })

    res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })

}


export async function getAllProducts(req, res) {

    const products = await productModel.find()

    return res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })
}

export async function getProductDetails(req, res) {

    const { id } = req.params

    const product = await productModel.findById(id)

    if (!product) {
        return res.status(404).json({
            message: "Product is not found",
            success: false
        })
    }

    return res.status(200).json({
        message: "Product details featched successfully",
        success: true,
        product
    })
}


export async function addProductVarient(req, res) {
    try {
        const productId = req.params.productId
        const product = await productModel.findOne({
            _id: productId,
            seller: req.user._id
        })

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
                success: false
            })
        }

        const files = req.files || []
        const images = []
        if (files && files.length !== 0) {
            const uploaded = await Promise.all(files.map(async (file) => {
                return await uploadefile({
                    buffer: file.buffer,
                    fileName: file.originalname
                })
            }))
            uploaded.forEach(image => {
                if (image && image.url) {
                    images.push({ url: image.url })
                }
            })
        }

        const attributes = JSON.parse(req.body.attributes || "{}")
        if (Object.keys(attributes).length === 0) {
            return res.status(400).json({
                message: "At least one attribute is required to create a variant",
                success: false
            })
        }

        // Price is optional, inherits from parent if not provided
        const priceAmount = req.body.priceAmount ? Number(req.body.priceAmount) : product.price.amount
        const priceCurrency = req.body.priceCurrency || product.price.currency || "INR"
        const stock = req.body.stock ? Number(req.body.stock) : 0

        const newVariant = {
            images,
            stock,
            attributes,
            price: {
                amount: priceAmount,
                currency: priceCurrency
            }
        }

        product.variants.push(newVariant)
        await product.save()

        return res.status(200).json({
            message: "Variant added successfully",
            success: true,
            product
        })

        
    } catch (err) {
        console.error("Failed to add product variant:", err)
        return res.status(500).json({
            message: "Internal server error while adding variant",
            success: false,
            error: err.message
        })
    }

    
}

export async function updateVariantStock(req, res) {
    try {
        const { productId, variantId } = req.params
        const stock = Number(req.body.stock)

        if (isNaN(stock)) {
            return res.status(400).json({
                message: "Stock must be a valid number",
                success: false
            })
        }

        const product = await productModel.findOne({
            _id: productId,
            seller: req.user._id
        })

        if (!product) {
            return res.status(404).json({
                message: "Product not found or unauthorized",
                success: false
            })
        }

        const variant = product.variants.id(variantId)
        if (!variant) {
            return res.status(404).json({
                message: "Variant not found",
                success: false
            })
        }

        variant.stock = stock
        await product.save()

        return res.status(200).json({
            message: "Variant stock updated successfully",
            success: true,
            product
        })
    } catch (err) {
        console.error("Failed to update variant stock:", err)
        return res.status(500).json({
            message: "Internal server error while updating stock",
            success: false,
            error: err.message
        })
    }
}
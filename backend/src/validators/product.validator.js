import {body,validateRequest, validationResult} from "express-validator"

function validateRequest(req,res,next){

    const errors = validationResult(req)

    if(!errors.isEmpty()){
        return res.status(400).json({message: "Validation error",error:errors.array()})
    }

    next()
}

export const createProductValidator = [
    body("title").notEmpty().withMessage("Title is required"),
    body("discription").notEmpty().withMessage("Description is required"),
    body("priceAmount").isNumeric().withMessage("price amount must be number"),
    body("priceCurrency").notEmpty().withMessage("price currency is required"),
    validateRequest
]
import {createProduct,getSellerProducts,getAllProducts, getProductByID, addProductVarients, updateVariantStock} from "../services/product.api.js"
import { useDispatch } from "react-redux"
import {setSellerProducts,setProducts} from "../state/product.sclice.js"

export const useProduct = () =>{
    const dispatch = useDispatch()
    async function handleCreateProduct(formData){
        const data = await createProduct(formData)

        return data.product
    }

    async function handleGetSellerProduct(){

        const data = await getSellerProducts()
        dispatch(setSellerProducts(data.products))
        return data.products
    }

    async function handleGetAllProducts(){
        const data = await getSellerProducts()
        dispatch(setSellerProducts(data.products))
        return data.products
    }

    async function handleGetAllProducts(){
        const data = await getAllProducts()
        dispatch(setProducts(data.products))
    }

    async function handleGetProductById(productId){
         const data = await getProductByID(productId)

         return data.product
    }

    // async function handleCreateVariant(productId , newProductVarients){
    //     const data = await addProductVarients(productId,newProductVarients)

    //     return data.product
    // }

    async function handleCreateVariant(productId, newProductVarients) {
        // Placeholder for API call
        const data = await addProductVarients(productId , newProductVarients)

        return data.product
    }

    async function handleUpdateStock(productId, variantId, stock) {
        const data = await updateVariantStock(productId, variantId, stock)
        return data.product
    }

    return {handleCreateProduct,handleGetSellerProduct,handleGetAllProducts,handleGetProductById, handleCreateVariant,handleUpdateStock}
}


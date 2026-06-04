import axios from "axios"

const productApiInstance = axios.create({
    baseURL:"/api/products",
    withCredentials:true,
})


export async function createProduct(formData){

    const response = await productApiInstance.post("/",formData)

    return response.data
}

export async function getSellerProducts(){

    const response = await productApiInstance.get("/seller")

    return response.data
}

export async function getAllProducts(){

    const response = await productApiInstance.get("/")
    return response.data
    
    

}

export async function getProductByID(productId){

    const response = await productApiInstance.get(`/detail/${productId}`)

    return response.data
}

export async function addProductVarients(productId, formData){
    const response = await productApiInstance.post(`/${productId}/variants`, formData)
    return response.data
}

export async function updateVariantStock(productId, variantId, stock){
    const response = await productApiInstance.put(`/${productId}/variants/${variantId}/stock`, { stock })
    return response.data
}


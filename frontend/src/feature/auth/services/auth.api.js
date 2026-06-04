import axios from "axios";


const authApiInstance = axios.create({
    baseURL:"/api/auth",
    withCredentials:true,
})


export async function register({email,contact,password,fullname,isSeller}){

    const response = await authApiInstance.post("/register",{
        email,
        password,
        contact,
        fullname,
        isSeller
    })

    return response.data
}

 /**
     * http://localhost:3000/api/auth/login
     */
export async function login({email,password}){

    const response = await authApiInstance.post("/login",{email,password})
    console.log(response.data)
    return response.data
}

export  async function getMe(){
    const response = await authApiInstance.get("/me")
    console.log(response.data)
    return response.data
}
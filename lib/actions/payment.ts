import { authFetch, protectedMutation } from "../core/server"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

export const checkoutVerify=async(sessionId:string)=>{

    const res=await protectedMutation(`${BASE_URL}/pricing/checkout-verify`,"POST",{sessionId})
    return res.json()

}


export const getPayments= async(query: string = "")=>{
    const res= await authFetch(`${BASE_URL}/payments?${query}`)

    return res.json();
}
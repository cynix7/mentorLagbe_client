const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

export const checkoutVerify=async(sessionId:string)=>{

    const res=await fetch(`${BASE_URL}/pricing/checkout-verify`,{
        method:'POST',
        headers:{
            'Content-Type' : 'application/json',
        },
        body: JSON.stringify({sessionId}),
    })
    return res.json()

}


export const getPayments= async(query: string = "")=>{
    const res= await fetch(`${BASE_URL}/payments?${query}`)

    return res.json();
}
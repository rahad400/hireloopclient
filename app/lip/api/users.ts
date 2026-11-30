import { headers } from "next/headers";
import { auth } from "../auth";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"


const getUsersPremium = async  (userId:string) => {
    const res = await fetch(`${BASE_URL}/user/${userId}/premium`,{
        method:'GET',
        cache:'no-cache'
    });
    return await res.json()
};

export default getUsersPremium;


export const getUser = async () =>{
    const users = await auth.api.listUsers({
    query: { 

        sortBy: "name", // The field to sort by.
        sortDirection: "desc", // The direction to sort by.
        // The operator to use for the filter.
    },
    // This endpoint requires session cookies.
    headers: await headers(),
});
}
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export const getSession = async () => {
    "use server"
    const session = await auth.api.getSession({
        headers: await headers()
    })
    return session
}

export const getToken = async () => {
    const session = await getSession();
    if (!session || !session.session?.token) {
        redirect("/unauthorized");
    }
    return session.session.token;
}

export const authFetch = async(api: string) =>{
    const token = await getToken();
    const res = await fetch(api, {
        headers: {
            authorization: `Bearer ${token}`
        }
    })
    return res;
}

export const protectedMutation = async (api: string, method: string, data?: unknown) => {
    const token = await getToken();
    const res = await fetch(api, {
        method: method,
        headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${token}`
        },
        body: data ? JSON.stringify(data) : null
    })

    if(res.status===401 || res.status===403){
        redirect("/unauthorized")
    }
    return res;
}

export const requireRole = async (role: string) => {
    let session: Awaited<ReturnType<typeof getSession>> | null = null;
    try {
        session = await getSession();
    } catch (error) {
        // Session lookup failed (DB hiccup, invalid cookie, env issue) —
        // treat it as signed out instead of crashing into the error page.
        console.error("requireRole: failed to read session:", error);
    }
    if (!session || session.user?.role !== role) {
        redirect("/unauthorized");
    }
    return session;
}
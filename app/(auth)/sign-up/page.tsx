"use client"

import { AuthForm } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
export default function SignUpPage() {
    const router = useRouter();
    async function handleSignUp(data: Record<string, FormDataEntryValue>) {
        const { data: resultData, error } = await authClient.signUp.email({
            name: data.name as string,
            email: data.email as string,
            password: data.password as string,
            callbackURL: "/",
            role: String(data.role) as "student" | "tutor",
        });
        console.log("Sign Up response:", resultData, error);
        if(error) {
            console.error("Sign Up error:", error);
        } else {
            router.refresh();
            router.push("/");
        }
    }

    return <AuthForm mode="sign-up" onSubmit={handleSignUp} />
}

"use client"

import { AuthForm } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
    async function handleSignUp(data: Record<string, FormDataEntryValue>) {
        const { data: resultData, error } = await authClient.signUp.email({
            name: data.name as string,
            email: data.email as string,
            password: data.password as string,
            callbackURL: "/",

        });
        console.log("Sign Up response:", resultData, error);
    }

    return <AuthForm mode="sign-up" onSubmit={handleSignUp} />
}

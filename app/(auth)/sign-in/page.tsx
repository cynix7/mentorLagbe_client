"use client"

import { AuthForm } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
    async function handleSignIn(data: Record<string, FormDataEntryValue>) {
        const { data: responseData, error } = await authClient.signIn.email({
            email: data.email as string,
            password: data.password as string,
            rememberMe: true,
            callbackURL: "/",
        });
        console.log("Sign-in response:", responseData, error);
    }

    return <AuthForm mode="sign-in" onSubmit={handleSignIn} />
}

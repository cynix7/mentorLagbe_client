"use client"

import { Suspense } from "react";

import { AuthForm } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client";
import { useSearchParams } from "next/navigation";

function SignInForm() {
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("redirectTo") || "/";

    async function handleSignIn(data: Record<string, FormDataEntryValue>) {
        const { data: responseData, error } = await authClient.signIn.email({
            email: data.email as string,
            password: data.password as string,
            rememberMe: true,
            callbackURL: redirectTo,
        });
        console.log("Sign-in response:", responseData, error);
    }

    return <AuthForm mode="sign-in" onSubmit={handleSignIn} />
}

export default function SignInPage() {
    return (
        <Suspense fallback={null}>
            <SignInForm />
        </Suspense>
    )
}

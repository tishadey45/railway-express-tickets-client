import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import { AuthCard } from "@/components/auth/AuthCard";
import { FormField } from "@/components/ui/FormField";

const MIN_PASSWORD_LENGTH = 8;

export function SignUpPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      toast.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({ name, email, password });

      if (error) {
        toast.error(error.message ?? "Could not create your account.");
        return;
      }

      toast.success("Account created. You are signed in!");
      navigate("/", { replace: true });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) {
      return;
    }
    setGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/`,
      });
      if (error) {
        const notConfigured =
          error.code === "PROVIDER_NOT_FOUND" ||
          (error.message ?? "").toLowerCase().includes("provider not found");
        toast.error(
          notConfigured
            ? "Google sign-in isn't configured yet. Please use email and password."
            : (error.message ?? "Google sign-in failed. Please try again."),
        );
      }
    } catch {
      toast.error(
        "Google sign-in is not available right now. Please use email and password.",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Fill in the details below to create your account"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/sign-in" className="font-medium text-blue hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        <FormField
          name="name"
          label="Full name"
          type="text"
          placeholder="Your full name"
          autoComplete="name"
          disabled={loading}
        />
        <FormField
          name="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
        />
        <FormField
          name="password"
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          disabled={loading}
        />
        <FormField
          name="confirmPassword"
          label="Confirm password"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-3 text-sm font-semibold text-white transition-colors border rounded-md border-blue bg-blue hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={googleLoading}
        className="w-full px-4 py-3 mt-3 text-sm font-semibold transition-colors bg-white border rounded-md shadow-sm border-navy/20 text-navy hover:bg-cloud focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:opacity-60"
      >
        {googleLoading ? "Redirecting..." : "Continue with Google"}
      </button>
    </AuthCard>
  );
}




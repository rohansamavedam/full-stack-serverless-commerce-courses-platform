import { useEffect } from "react";
import { signIn } from "next-auth/react";

export default function SignInRedirect() {
  useEffect(() => {
    signIn("cognito", { callbackUrl: "/userdashboard" });
  });

  return <div style={{ padding: 24 }}>Redirecting to sign in…</div>;
}

import NextAuth, { type NextAuthOptions } from "next-auth";
import CognitoProvider from "next-auth/providers/cognito";

type JWTExtra = {
  accessToken?: string;
  idToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  error?: string;
};

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    idToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    error?: string;
  }
}


declare module "next-auth" {
  interface Session {
    accessToken?: string;
    idToken?: string;
    error?: string;
  }
}

async function refreshCognitoTokens(oldToken: JWTExtra) {
  try {
    if (!oldToken.refreshToken) {
      throw new Error("No refresh token present");
    }

    const issuer = process.env.COGNITO_ISSUER!;
    const clientId = process.env.COGNITO_CLIENT_ID!;
    const clientSecret = process.env.COGNITO_CLIENT_SECRET!;

    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: oldToken.refreshToken,
      client_id: clientId,
    });

    // Basic auth is recommended by Cognito; include both for safety
    const res = await fetch(`${issuer}/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
          "Basic " +
          Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
      },
      body,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Refresh failed (${res.status}): ${errText}`);
    }

    const json = await res.json();

    // Cognito returns expires_in (seconds). id_token is usually present.
    const now = Math.floor(Date.now() / 1000);
    const next: JWTExtra = {
      ...oldToken,
      accessToken: json.access_token ?? oldToken.accessToken,
      idToken: json.id_token ?? oldToken.idToken,
      refreshToken: json.refresh_token ?? oldToken.refreshToken, // may be omitted; keep old
      expiresAt: json.expires_in ? now + Number(json.expires_in) : oldToken.expiresAt,
      error: undefined,
    };

    return next;
  } catch {
    return {
      ...oldToken,
      error: "RefreshAccessTokenError",
    };
  }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CognitoProvider({
      clientId: process.env.COGNITO_CLIENT_ID!,
      clientSecret: process.env.COGNITO_CLIENT_SECRET!,
      issuer: process.env.COGNITO_ISSUER!,
      httpOptions: { timeout: 10000 },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // First login: persist everything we can
      if (account) {
        // `expires_at` is seconds epoch from NextAuth (if provided by provider)
        const now = Math.floor(Date.now() / 1000);
        const expiresAt =
          // Some providers give account.expires_at
          // If not available, default to 55 minutes from now.
          (account.expires_at as number | undefined) ?? now + 55 * 60;

        return {
          ...token,
          accessToken: account.access_token,
          idToken: account.id_token,
          refreshToken: account.refresh_token, // <- critical
          expiresAt,
          error: undefined,
        };
      }

      // Subsequent calls: if token not near expiry, return as-is
      const willExpireAt = (token as JWTExtra).expiresAt ?? 0;
      const now = Math.floor(Date.now() / 1000);

      if (now < willExpireAt - 60) {
        return token;
      }

      // Expired/near-expiry: refresh
      return await refreshCognitoTokens(token as JWTExtra);
    },

    async session({ session, token }) {
      session.accessToken = (token as JWTExtra).accessToken;
      session.idToken = (token as JWTExtra).idToken;
      session.error = (token as JWTExtra).error;
      return session;
    },
  },
};

export default NextAuth(authOptions);

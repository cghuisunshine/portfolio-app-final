import { Auth0Client } from "@auth0/nextjs-auth0/server";

const appBaseUrl =
  process.env.APP_BASE_URL ||
  process.env.AUTH0_BASE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL;

const client = new Auth0Client({
  appBaseUrl,
  routes: {
    login: "/api/auth/login",
    logout: "/api/auth/logout",
    callback: "/api/auth/callback",
    profile: "/api/auth/me",
    accessToken: "/api/auth/token",
    backChannelLogout: "/api/auth/backchannel-logout",
  },
});

export const auth0 = {
  client,
  middleware(request) {
    return client.middleware(request);
  },
  withApiAuthRequired(handler) {
    return client.withApiAuthRequired(handler);
  },
  async getSession(request) {
    try {
      return await client.getSession(request);
    } catch (error) {
      // Return null on session decode issues (e.g., rotated secret or stale cookies)
      console.error("Auth0 getSession error", error);
      return null;
    }
  },
  async requireSession(request) {
    const session = await auth0.getSession(request);
    if (!session?.user) {
      throw new Error("Unauthorized");
    }
    return session;
  },
};

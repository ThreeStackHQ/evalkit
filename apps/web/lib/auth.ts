import type { NextAuthOptions } from "next-auth"
import GitHubProvider from "next-auth/providers/github"

// Note: env is not imported here to avoid breaking build without env vars.
// In production, ensure GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET are set.
export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env["GITHUB_CLIENT_ID"] ?? "",
      clientSecret: process.env["GITHUB_CLIENT_SECRET"] ?? "",
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        // @ts-expect-error — extending session type
        session.user.id = token.sub
      }
      return session
    },
  },
}

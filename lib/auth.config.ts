import Google from "next-auth/providers/google"
import Github from "next-auth/providers/github"
import Credentials from "next-auth/providers/credentials"
import type { NextAuthConfig } from "next-auth"
import { prisma } from "./prisma"
import bcrypt from "bcryptjs"

export default {
    callbacks: {
        async signIn({ user, account, profile }) {
            return true
        },
        async redirect({ url, baseUrl }) {
            // Si l'URL contient déjà une redirection spécifique, l'utiliser
            if (url.startsWith("/")) return `${baseUrl}${url}`
            if (url.startsWith(baseUrl)) return url
            
            // Redirection par défaut vers dashboard (la logique de redirection basée sur le rôle est gérée côté client)
            return `${baseUrl}/dashboard`
        },
        async session({ session, token }) {
            if (token?.id) {
                session.user.id = token.id as string
            }
            if (token?.role) {
                session.user.role = token.role as "ADMIN" | "OPERATOR"
            }
            if (token?.status) {
                session.user.status = token.status as "ACTIVE" | "INACTIVE"
            }
            return session
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.role = user.role
                token.status = user.status
            }
            // Si le token n'a pas d'id mais a un email, récupérer l'utilisateur depuis la DB
            if (!token.id && token.email) {
                try {
                    const dbUser = await prisma.user.findUnique({
                        where: { email: token.email }
                    })
                    if (dbUser) {
                        token.id = dbUser.id
                        token.role = dbUser.role
                        token.status = dbUser.status
                    }
                } catch (error) {
                    console.error("Erreur lors de la récupération de l'utilisateur:", error)
                }
            }
            return token
        }
    },
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
        Github({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
        }),
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null
                }

                const user = await prisma.user.findUnique({
                    where: {
                        email: credentials.email as string
                    }
                })

                if (!user || !user.password) {
                    return null
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password as string,
                    user.password
                )

                if (!isPasswordValid) {
                    return null
                }

                // Vérifier si l'utilisateur est actif
                if (user.status !== "ACTIVE") {
                    return null
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    status: user.status,
                }
            }
        })
    ],
} satisfies NextAuthConfig
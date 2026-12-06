import { env } from "cloudflare:workers";
import { createCookieSessionStorage } from "react-router";

type SessionData = { authed?: boolean; admin?: boolean };

export const { getSession, commitSession } = 
    createCookieSessionStorage<SessionData>({
        cookie: {
            name: "+__session",
            httpOnly: true,
            secure: import.meta.env.PROD,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 7, //Seven days
            secrets: [env.SESSION_SECRET],
        },
    });

export const sessionForm = (request: Request) => getSession(request.headers.get("Cookie"));
// The __Host- prefix makes browsers require Secure + Path=/ and no Domain.
export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-session" : "session";

export const serverConfig = {
  port: Number(process.env.PORT ?? 8000),
  allowedOrigin: process.env.ALLOWED_ORIGIN,
};

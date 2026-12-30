/** An error the user may see. Throw it from a service; the error handler sends it. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly data: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "AppError";
  }
}

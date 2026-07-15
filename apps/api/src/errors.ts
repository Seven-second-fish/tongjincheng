export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function ok<T>(data: T) {
  return { code: 0, message: 'ok', data };
}

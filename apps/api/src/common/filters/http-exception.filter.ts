export interface ErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  timestamp: string;
  path: string;
}

export class HttpExceptionFilter {
  /**
   * Sanitizes all error outputs to prevent sensitive data/PII leakage
   */
  public static sanitize(statusCode: number, message: string, path: string): ErrorResponse {
    // Scrub potential database connection strings or tokens
    const scrubbedMessage = message
      .replace(/postgres:\/\/[^@]+@/g, 'postgres://***@')
      .replace(/bearer\s+[a-zA-Z0-9\-_.]+/gi, 'Bearer [REDACTED]')
      .replace(/password\s*=\s*['"][^'"]+['"]/gi, 'password=[REDACTED]');

    return {
      statusCode,
      error: statusCode >= 500 ? 'Internal Server Error' : 'Bad Request',
      message: scrubbedMessage,
      timestamp: new Date().toISOString(),
      path,
    };
  }
}

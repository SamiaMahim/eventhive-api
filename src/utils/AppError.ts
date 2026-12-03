export interface FieldError {
  field: string;
  message: string;
}

class AppError extends Error {
  statusCode: number;
  errors: FieldError[] | undefined;

  constructor(statusCode: number, message: string, errors?: FieldError[]) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export default AppError;

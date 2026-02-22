import { Request, Response, NextFunction } from 'express';
import { sendError } from '../helpers/response';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', error);

  if (error.name === 'ValidationError') {
    return sendError(res, 'Validation Error', 400, error.message);
  }

  if (error.name === 'UnauthorizedError') {
    return sendError(res, 'Unauthorized', 401, error.message);
  }

  if (error.name === 'CastError') {
    return sendError(res, 'Invalid ID format', 400, error.message);
  }

  if (error.message.includes('duplicate key')) {
    return sendError(res, 'Duplicate entry', 409, error.message);
  }

  return sendError(
    res,
    'Internal Server Error',
    500,
    process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  );
};

export const notFoundHandler = (req: Request, res: Response) => {
  return sendError(res, `Route ${req.originalUrl} not found`, 404);
};

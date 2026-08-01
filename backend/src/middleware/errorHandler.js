import { AppError } from '../errors/appError.js';

export const notFoundHandler = (req, res) => {
    res.status(404).json({
        error: {
            code: 'NOT_FOUND',
            message: `Route ${req.method} ${req.path} not found.`,
        },
    });
};

export const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const appError = error instanceof AppError
        ? error
        : new AppError(500, 'INTERNAL_SERVER_ERROR', 'Unexpected server error.');

    if (!appError.isOperational || appError.details) {
        console.error(error);
    }

    return res.status(appError.statusCode).json({
        error: {
            code: appError.code,
            message: appError.message,
        },
    });
};

import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class AllExceptionsFilter implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const status = exception.getStatus();
        const res = exception.getResponse();

        let message: string | string[];
        let error: string;

        if (typeof res === 'string') {
            message = res;
            error = exception.name;
        } else {
            const r = res as Record<string, any>;
            message = Array.isArray(r.message)
                ? r.message
                : r.message || exception.message;
            error = r.error || exception.name;
        }

        response.status(status).json({
            statusCode: status,
            error,
            message,
        });
    }
}

// @Catch(HttpException)
// export class AllExceptionsFilter implements ExceptionFilter {
//     catch(exception: HttpException, host: ArgumentsHost) {
//         const ctx = host.switchToHttp();
//         const response = ctx.getResponse();
//         const status = exception.getStatus();
//         const res = exception.getResponse();

//         let message: string;
//         let error: string;

//         if (typeof res === 'string') {
//             message = res;
//             error = exception.name;
//         } else {
//             const r = res as Record<string, any>;
//             message = r.message || exception.message;
//             error = r.error || exception.name;
//         }

//         response.status(status).json({
//             statusCode: status,
//             error,
//             message,
//         });
//     }
// }

import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
    ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { JwtService } from '@nestjs/jwt';

// # RolesGuard Usage
// - @Roles('admin')                    -> Chỉ user có role 'admin' mới truy cập
// - @Roles('allUser')                  -> Mọi user hợp lệ đều được truy cập
// - Route không có @Roles decorator    -> free access
// - request.user                       -> Chứa payload JWT

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private jwtService: JwtService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = this.extractToken(request);
        if (!token) throw new UnauthorizedException('Thiếu token');

        let payload: any;
        try {
            payload = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET,
            });
        } catch {
            throw new UnauthorizedException('Token không hợp lệ hoặc hết hạn');
        }

        request.user = payload; // gán user để @Req() dùng được
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(
            ROLES_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (requiredRoles?.includes('allUser')) {
            return true;
        }

        if (requiredRoles && !requiredRoles.includes(payload.role)) {
            throw new ForbiddenException('Không đủ quyền');
        }

        // Nếu route có @Roles -> check role
        if (requiredRoles && !requiredRoles.includes(payload.role)) {
            throw new ForbiddenException('Không đủ quyền');
        }

        return true;
    }

    private extractToken(req: any): string | undefined {
        const [type, token] = req.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}

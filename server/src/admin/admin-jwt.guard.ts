import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AdminService } from './admin.service';

@Injectable()
export class AdminJwtGuard implements CanActivate {
  constructor(private adminService: AdminService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing admin authorization token.');
    }

    const token = authHeader.slice(7);
    const payload = this.adminService.verifyAdminToken(token);
    request.adminUser = payload;
    return true;
  }
}

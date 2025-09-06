import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Req,
    UnauthorizedException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { LoginUserDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register.sto';
import { changePassUserDto } from './dto/changePass.dto';

import { Roles, enumroles } from '@/auth/roles.decorator';
import type { Request } from 'express';

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Post('login')
    login(@Body() loginInfo: LoginUserDto) {
        return this.userService.login(loginInfo);
    }

    @Post('register')
    register(@Body() registerInfo: RegisterUserDto) {
        return this.userService.register(registerInfo);
    }

    @Post('changePass')
    changePass(@Req() req: Request, @Body() userinfo: changePassUserDto) {
        if (!req.user) {
            throw new UnauthorizedException('Bạn cần đăng nhập trước');
        }
        return userinfo;
    }

    @Get('/self/:id')
    myProfile(@Req() req: Request) {
        if (!req.user)
            throw new UnauthorizedException('Bạn cần đăng nhập trước');
        return this.userService.findSelf(req.user._id);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.userService.findOne(id);
    }

    @Roles(enumroles.ADMIN)
    @Get()
    findAll() {
        return this.userService.findAll();
    }

    @Roles(enumroles.ADMIN)
    @Delete(':id')
    sortDelete(@Param('id') id: string) {
        return this.userService.sortDelete(id);
    }
}

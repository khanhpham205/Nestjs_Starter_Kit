import {
    BadRequestException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { User } from './schema/user.schema';
import { Model } from 'mongoose';
import { LoginUserDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register.sto';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { sendMailHelper } from '@/helper/nodemailer';
import { generateOtp } from '@/helper/OTP';

// local cache
const otpCache = new Map<string, { otp: string; expire: number }>();
setInterval(() => {
    const now = Date.now();
    for (const [email, record] of otpCache.entries()) {
        if (record.expire < now) otpCache.delete(email);
    }
}, 60_000);

@Injectable()
export class UserService {
    constructor(
        @InjectModel(User.name)
        private M_User: Model<User>,

        private jwtService: JwtService,
    ) {}

    async genPassword(password: string) {
        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password, salt);
        return hashPassword;
    }

    async login(LoginInfo: LoginUserDto) {
        const user = await this.findOne(LoginInfo.email);
        if (!user) {
            throw new BadRequestException('Không tìm thấy tài khoản');
        }

        const checkPass = await bcrypt.compare(
            LoginInfo.password,
            user.password,
        );
        if (!checkPass) {
            throw new UnauthorizedException('Sai mật khẩu');
        }
        const payload = {
            sub: user._id,
            username: user.name,
            role: user.role,
        };
        return {
            access_token: await this.jwtService.signAsync(payload),
        };
    }

    async register(registerInfo: RegisterUserDto) {
        const isExist = await this.M_User.exists({ email: registerInfo.email });
        if (isExist) {
            throw new BadRequestException('email đã tồn tại');
        }
        const hashPassword = await this.genPassword(registerInfo.password);
        const newUser = await this.M_User.create({
            ...registerInfo,
            password: hashPassword,
        });
        return 'đăng ký thành công';
    }

    async resetPass(email: string) {
        const userExist = await this.M_User.findOne({ email });
        if (!userExist) return 'Gmail send successfully'; // không reveal email

        const OTP = generateOtp();

        // lưu OTP in-memory 5 phút
        otpCache.set(email, { otp: OTP, expire: Date.now() + 5 * 60_000 });

        await sendMailHelper(
            email,
            '<Your App> Password Reset OTP',
            `<p>Your OTP is: <strong>${OTP}</strong></p>`,
        );

        return 'Gmail send successfully';
    }
    async resetPassCheckOTP(email: string, OTP: string) {
        const record = otpCache.get(email);

        if (!record || Date.now() > record.expire || record.otp !== OTP) {
            otpCache.delete(email); // xoá OTP ngay khi hết hạn hoặc sai
            throw new BadRequestException('OTP invalid or expired');
        }

        return 'OTP valid';
    }
    async resetPassByOTP(email: string, OTP: string, newPass: string) {
        const record = otpCache.get(email);

        if (!record || Date.now() > record.expire || record.otp !== OTP) {
            otpCache.delete(email);
            throw new BadRequestException('OTP invalid or expired');
        }

        // xóa OTP sau khi dùng
        otpCache.delete(email);

        const user = await this.M_User.findOne({ email });
        if (!user) throw new BadRequestException('User not found');

        const hashPassword = await this.genPassword(newPass);
        user.password = hashPassword;
        await user.save();

        // gửi mail thông báo
        sendMailHelper(
            email,
            'Password Changed',
            `<p>Your password has been changed successfully.</p>`,
        );

        return 'Password changed successfully';
    }

    async changePass(userID: string, oldPass: string, newPass: string) {
        // check user
        // check old pass
        // change Pass
        // send mail
        const user = await this.M_User.findById(userID);
        if (!user) {
            throw new BadRequestException('User not found');
        }
        const checkOldPass = await bcrypt.compare(oldPass, user.password);
        if (!checkOldPass) {
            throw new BadRequestException('Incorrect old password');
        }
        const hashPassword = await this.genPassword(newPass);
        user.password = hashPassword;
        await user.save();
        return 'Password changed successfully';
    }

    async findOne(email: string) {
        const user = await this.M_User.findOne({ email });
        return user;
    }

    async findAll() {
        const user = await this.M_User.find().select('-password');
        return user;
    }

    async findSelf(userId: string) {
        const user = await this.M_User.findById(userId).select('-password');
        return user;
    }

    update(id: number) {
        return `This action updates a #${id} user`;
    }

    async sortDelete(id: string) {
        const user = await this.M_User.findById(id);
        if (!user) {
            throw new BadRequestException('Người dùng không tồn tại');
        }
        user.deletedAt = new Date();
        user.active = false;
        await user.save();
        return `Xóa mềm người dùng thành công`;
    }
}
// =====================
// Nhóm Auth
// Đăng ký tài khoản (sign up).
// Đăng nhập (login).`
// Đăng xuất (logout).
// Quên mật khẩu (forgot password → reset password).
// Đổi mật khẩu (change password khi đang đăng nhập).
// Xác minh email / số điện thoại (email/OTP verify).
// Bảo mật bổ sung (2FA, nếu có).
// Refresh token / duy trì phiên đăng nhập.

// Nhóm Profile cơ bản
// Cập nhật thông tin cá nhân (update profile).
// Upload avatar (nếu cần).

// Nhóm Khác (tùy sản phẩm)
// Quản lý session đang hoạt động (logout từ xa).
// Cài đặt thông báo.
// Xoá tài khoản / deactivate account.

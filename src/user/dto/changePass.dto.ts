import { IsNotEmpty, Matches } from 'class-validator';

const lowerCase = '(?=.*[a-z])';
const upperCase = '(?=.*[A-Z])';
const number = '(?=.*\\d)';
const symbol = '(?=.*[^A-Za-z0-9])';
const noSpace = '(?!.*\\s)';
const length = '.{8,}';

// always check length last

// gom lại: tất cả lookahead phải đứng trước, rồi mới đến length
const passwordRegex = new RegExp(
    `^${lowerCase}${upperCase}${number}${symbol}${noSpace}${length}$`,
);

export class changePassUserDto {
    @IsNotEmpty()
    @Matches(passwordRegex, {
        message:
            'Mật khẩu phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt',
    })
    newPass: string;
}

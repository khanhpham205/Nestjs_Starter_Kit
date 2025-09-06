import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateProductDto {
    @IsNotEmpty()
    @IsString()
    name: String;

    @IsNotEmpty()
    @IsNumber()
    cost: string;

    @IsNotEmpty()
    @IsNumber()
    stock: number;

    thumbnail: String; // xử lý sau khi multer upload
    desc: string;
}

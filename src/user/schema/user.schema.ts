import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
@Schema({ collection: 'user', timestamps: false })
export class User {
    @Prop({ unique: true, required: true })
    email: String;

    @Prop()
    password: string;

    @Prop()
    googleId: string;

    @Prop({ unique: false, required: true })
    name: string;

    @Prop()
    phone: string;

    @Prop({ enum: ['customer', 'staff', 'manager'], default: 'customer' })
    role: String;

    @Prop()
    deletedAt: Date;

    @Prop()
    active: boolean;
}

// Tạo Schema từ class
export const UserSchema = SchemaFactory.createForClass(User);

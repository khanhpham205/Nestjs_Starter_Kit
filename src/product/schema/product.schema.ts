import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ collection: 'product', timestamps: false })
export class Product {
    @Prop({ unique: true, required: true })
    name: String;

    @Prop({ required: true })
    cost: string;

    @Prop({ required: true })
    stock: number;

    @Prop()
    desc: string;

    @Prop({ required: true })
    thumbnail: String;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

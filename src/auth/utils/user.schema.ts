import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { UserRole } from "./user-role.enum";

@Schema()
export class User {
    @Prop()
    name: string;

    @Prop({ unique: true })
    email: string;

    @Prop()
    password: string;

    @Prop({ required: true, enum: UserRole })
    role: UserRole;

    @Prop()
    outletId?: string;
}
export const UserSchema = SchemaFactory.createForClass(User)
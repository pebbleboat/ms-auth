import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { UserRole } from './enums';

@Schema()
export class User {
  @Prop()
  name: string;

  @Prop({ unique: true })
  email: string;

  @Prop()
  password: string;

  @Prop({ type: String, required: true, enum: UserRole })
  role: UserRole;

  @Prop()
  outletId?: string;

  @Prop()
  providerId?: string;

  @Prop()
  picture?: string;

  @Prop()
  provider?: string;
}
export const UserSchema = SchemaFactory.createForClass(User);

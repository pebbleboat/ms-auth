import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  MinLength,
} from 'class-validator';
import { UserRole } from '../enums';

export class SignUpDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  @IsOptional()
  password: string;

  @IsEnum(UserRole)
  role: UserRole;

  @IsOptional()
  googleId: string;
}

export class LoginDto {
  @IsNotEmpty()
  @IsEnum(UserRole)
  role: UserRole;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;
}

export class ForgotPasswordDto {
  @IsEnum(UserRole)
  role: UserRole;

  @IsEmail()
  email: string;
}
export class ResetPasswordDto {
  @IsEnum(UserRole)
  role: UserRole;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;
}

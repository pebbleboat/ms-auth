import { IsEmail, IsEnum, IsNotEmpty, MinLength } from "class-validator"
import { UserRole } from "../user-role.enum"

export class SignUpDto {
    @IsNotEmpty()
    name: string

    @IsEmail()
    email: string

    @MinLength(6)
    password: string

    @IsEnum(UserRole)
    role: UserRole
}

export class LoginDto {
    @IsNotEmpty()
    @IsEnum(UserRole)
    role: UserRole

    @IsEmail()
    email: string

    @MinLength(6)
    password: string
}

export class ForgotPasswordDto {
    @IsEnum(UserRole)
    role: UserRole

    @IsEmail()
    email: string
}
export class ResetPasswordDto {
    @IsEnum(UserRole)
    role: UserRole

    @IsEmail()
    email: string

    @MinLength(6)
    password: string
}
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { ForgotPasswordDto, LoginDto, ResetPasswordDto, SignUpDto } from './utils/dto/auth.dto';
import { User } from './utils/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<User>,
    private JwtService: JwtService,
  ) { }

  async signUp(body: SignUpDto) {
    const existingUser = await this.userModel.findOne({
      email: body.email,
      role: body.role
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }
    const hashedPassword = await bcrypt.hash(body.password, 10);

    const user = await this.userModel.create({
      ...body,
      password: hashedPassword,
    });
    const token = this.JwtService.sign({
      userId: user._id,
      role: user.role,
    });
    return {
      status: 'success',
      accessToken: token
    };
  }

  async login(body: LoginDto) {
    const user = await this.userModel.findOne({
      email: body.email,
      role: body.role,
    });
    if (!user) {
      throw new UnauthorizedException('No account found with this email');
    }
    const isValidUser = await bcrypt.compare(body.password, user.password);
    if (!isValidUser) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const token = this.JwtService.sign({
      userId: user._id,
      role: user.role,
    });
    return {
      message: 'login successful',
      accessToken: token,
    };
  }

  async forgotPassword(body: ForgotPasswordDto) {
    const user = await this.userModel.findOne({
      email: body.email,
      role: body.role,
    });
    if (!user) {
      throw new UnauthorizedException('No account found with this email');
    }
    return {
      message: 'Email verified',
      status: 'success',
    };
  }
  async resetPassword(body: ResetPasswordDto) {
    const user = await this.userModel.findOne({
      email: body.email,
      role: body.role,
    });

    if (!user) {
      throw new UnauthorizedException('No account found with this email');
    }

    const hashedPassword = await bcrypt.hash(body.password, 10)
    user.password = hashedPassword
    await user.save()

    const token = this.JwtService.sign({
      userId: user._id,
      role: user.role,
    });

    return {
      message: 'Password updated successfully',
      accessToken: token,
      status: 'success',
    };
  }

  async loginAsOutlet(outletId: string, userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const token = this.JwtService.sign({
      userId,
      role: user.role,
      outletId,
    });

    return {
      accessToken: token,
      status: 'success',
    };
  }

}

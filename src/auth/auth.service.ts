import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcrypt';
import { Model, Types } from 'mongoose';
import {
  ForgotPasswordDto,
  LoginDto,
  ResetPasswordDto,
  SignUpDto,
} from './utils/dto/auth.dto';
import { UserRole } from './utils/enums';
import { User } from './utils/user.schema';

export interface IGoogleUser {
  email: string;
  role?: UserRole;
  firstName: string;
  lastName: string;
  picture?: string;
  provider: string;
  providerId: string;
}

type TokenUser = Pick<User, 'role' | 'outletId'> & { _id: Types.ObjectId };

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<User>,
    private JwtService: JwtService,
  ) { }
  private generateAccessToken(user: TokenUser) {
    return this.JwtService.sign({
      userId: user._id,
      role: user.role,
      outletId: user.outletId,
    });
  }

  async googleLogin(googleUser: IGoogleUser) {
    if (!googleUser) {
      throw new UnauthorizedException('Google authentication failed');
    }
    const {
      email,
      role = UserRole.CUSTOMER,
      firstName,
      lastName,
      picture,
      provider,
      providerId,
    } = googleUser;
    let user = await this.userModel.findOne({
      email,
      role,
    });

    if (!user) {
      const createdUser = await this.userModel.create({
        email,
        role,
        name: firstName + ' ' + lastName,
        picture,
        provider,
        providerId,
      });
      user = createdUser;
    }

    if (!user.providerId) {
      user.provider = 'google';
      user.providerId = googleUser.providerId;
      user.picture = googleUser.picture;

      await user.save();
    }

    const token = this.generateAccessToken(user);

    return {
      status: 'success',
      accessToken: token,
    };
  }

  async signUp(body: SignUpDto) {
    const existingUser = await this.userModel.findOne({
      email: body.email,
      role: body.role,
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }
    const hashedPassword = await bcrypt.hash(body.password, 10);

    const user = await this.userModel.create({
      ...body,
      password: hashedPassword,
    });
    const token = this.generateAccessToken(user);
    return {
      status: 'success',
      accessToken: token,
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

    const token = this.generateAccessToken(user);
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

    const hashedPassword = await bcrypt.hash(body.password, 10);
    user.password = hashedPassword;
    await user.save();

    const token = this.generateAccessToken(user);

    return {
      message: 'Password updated successfully',
      accessToken: token,
      status: 'success',
    };
  }

  async loginAsOutlet(outletId: string, userId: string) {
    const user = await this.userModel.findById(userId);
    // console.log("🚀 ~ AuthService ~ loginAsOutlet ~ user:", user)
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const payload = {
      _id: user._id,
      role: user.role,
      outletId: outletId as any,
    };
    const token = this.generateAccessToken(payload);

    return {
      accessToken: token,
      status: 'success',
    };
  }
}

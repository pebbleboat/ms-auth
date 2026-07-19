import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService, IGoogleUser } from './auth.service';
import {
  ForgotPasswordDto,
  LoginDto,
  ResetPasswordDto,
  SignUpDto,
} from './utils/dto/auth.dto';

import { AuthGuard } from '@nestjs/passport';
import * as express from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('signup')
  signUp(@Body() body: SignUpDto) {
    return this.authService.signUp(body);
  }

  @Post('login')
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Get('/google')
  @UseGuards(AuthGuard('google'))
  googleAuth() { }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(
    @Req()
    req: {
      user: IGoogleUser
    },
    @Res() res: express.Response,
  ) {
    const data = await this.authService.googleLogin(req.user);
    console.log("🚀 ~ AuthController ~ googleCallback ~ data:", data)
    // res.redirect(`http://localhost:3010?token=${data.accessToken}`);
    res.cookie('access_token', data.accessToken, {
      httpOnly: false,
      secure: false, // true in production
      sameSite: 'lax',
      path: '/',
    });
    res.redirect(`http://localhost:3010`);
  }

  @Post('forgot-password')
  forgetPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body);
  }

  @Post('reset-password')
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body);
  }
  @UseGuards(AuthGuard('jwt'))
  @Post('login-as-outlet/:outletId')
  loginAsOutlet(
    @Param('outletId') outletId: string,
    @Req() req: { user: { userId: string; role: string } },
  ) {
    const userId = req.user.userId;
    console.log("🚀 ~ AuthController ~ loginAsOutlet ~ e:", req.user)
    return this.authService.loginAsOutlet(outletId, userId);
  }
}

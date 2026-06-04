import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ForgotPasswordDto, LoginDto, ResetPasswordDto, SignUpDto } from './utils/dto/auth.dto';
import { JwtAuthGuard } from './utils/jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService
    ) {
    }

    @Post('signup')
    signUp(@Body() body: SignUpDto) {
        return this.authService.signUp(body)
    }

    @Post('login')
    login(@Body() body: LoginDto) {
        return this.authService.login(body)
    }

    @Post('forgot-password')
    forgetPassword(@Body() body: ForgotPasswordDto) {
        return this.authService.forgotPassword(body)
    }

    @Post('reset-password')
    resetPassword(@Body() body: ResetPasswordDto) {
        return this.authService.resetPassword(body)
    }
    @UseGuards(JwtAuthGuard)
    @Post('login-as-outlet/:outletId')
    loginAsOutlet(@Param('outletId') outletId: string, @Req() req) {
        const userId = req.user.userId
        return this.authService.loginAsOutlet(outletId, userId)
    }
}

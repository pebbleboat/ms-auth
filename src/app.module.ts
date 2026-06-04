import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './app.controller';

@Module({
  imports: [AuthModule, MongooseModule.forRoot(
    'mongodb://localhost:27017/auth_db',
  )],
  controllers: [HealthController],
  providers: [],
})
export class AppModule { }
     
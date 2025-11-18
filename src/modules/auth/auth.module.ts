import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '../user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { EnvVaribles } from 'src/types/declartion-merging';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
  imports:[
    UserModule , 
    JwtModule.registerAsync({
      global:true , 
      useFactory: (configService:ConfigService<EnvVaribles>) => ({
        secret: configService.get('JWT_SECRET') || 'JWT_SECRET'
      }) , 
      inject : [ConfigService]
    }), 
  ]
})
export class AuthModule {}

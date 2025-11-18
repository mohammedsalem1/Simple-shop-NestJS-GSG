import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { DatabaseModule } from './modules/database/database.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './modules/auth/guards/auth.guard';
import { EnvVaribles } from './types/declartion-merging';
import { JwtModule } from '@nestjs/jwt';
import { RoleGuard } from './modules/auth/guards/role.guard';
import { ProductModule } from './modules/product/product.module';
import { FileModule } from './modules/file/file.module';
import { OrderModule } from './modules/order/order.module';
import { TransactionModule } from './modules/transaction/transaction.module';


@Module({
  imports: [
    AuthModule,
    UserModule,
    DatabaseModule,
    ConfigModule.forRoot({
       isGlobal:true
    }) , 
      JwtModule.registerAsync({
      global:true , 
      useFactory: (configService:ConfigService<EnvVaribles>) => ({
        secret: configService.get('JWT_SECRET')
      }) , 
      inject : [ConfigService]
    }), ProductModule, FileModule, OrderModule, TransactionModule, 
  ],
  
  controllers: [AppController],
  providers: [AppService ,
    {
      provide: APP_GUARD , 
      useClass: AuthGuard
    } , 
    {
      provide: APP_GUARD , 
      useClass: RoleGuard
    }
  ],
})
export class AppModule {}

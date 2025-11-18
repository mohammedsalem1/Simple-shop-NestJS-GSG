import { Inject, Module } from '@nestjs/common';
import { FileService } from './file.service';
import { ImageKitProvider } from './imageKit.provider';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  
  imports:[MulterModule.registerAsync({
    imports:[FileModule],
    useFactory:(fileService:FileService) => {
      return {
        storage : fileService.imageKitMulterStorage() , 
        limits  : {fileSize:2*1024*1024} , 
        fileFilter: (req , file , cb) => {
          if (!file.mimetype.startsWith('image/')) {
             cb(new Error('Only image file by uploaded') , false)
          }
          cb(null , true)
        }
      }
    },
    inject:[FileService]
  })],
  providers: [FileService , ImageKitProvider],
  exports:[FileService , MulterModule]
})
export class FileModule {}

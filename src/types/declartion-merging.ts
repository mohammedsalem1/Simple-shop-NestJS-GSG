import { FileUploadResponse } from "@imagekit/nodejs/resources"
import { UserResponseDto } from "src/modules/auth/dto/auth.dto"

export type EnvVaribles =  {
    JWT_SECRET:string
    IMAGEKIT_PRIVATE_KEY:string
}
declare global {
     namespace Express {
       namespace Multer {
          interface File extends FileUploadResponse {}
       }
     
       interface Request {
          user: UserResponseDto['user']
       }

     }
     namespace NodeJS {
        interface ProcessEnv extends EnvVaribles {}
     }
     interface BigInt {
      toJSON():string
     }
}

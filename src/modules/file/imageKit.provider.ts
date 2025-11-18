import ImageKit from "@imagekit/nodejs"
import { ConfigService } from "@nestjs/config"
import { EnvVaribles } from "src/types/declartion-merging"

export const imageKitToken = 'ImageKitProvider'
export const ImageKitProvider = {
    provide:imageKitToken , 
    useFactory:(configService:ConfigService<EnvVaribles>) => {
      return new ImageKit({
        privateKey: configService.getOrThrow('IMAGEKIT_PRIVATE_KEY')
      })
    },
    inject:[ConfigService]
}
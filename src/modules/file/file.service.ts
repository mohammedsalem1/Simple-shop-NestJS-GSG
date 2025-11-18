import ImageKit, { toFile } from '@imagekit/nodejs';
import { Inject, Injectable } from '@nestjs/common';
import { imageKitToken } from './imageKit.provider';
import { StorageEngine } from 'multer';
import { Prisma } from 'generated/prisma';
import { PrismaClient } from '@prisma/client/extension';
import { SideEffectQueue } from 'src/utils/side-effects';

@Injectable()
export class FileService {
    constructor(@Inject(imageKitToken) private imageKit:ImageKit){}
     
    imageKitMulterStorage() {
        const imageKitStorage :StorageEngine = {
            _handleFile : (req, file, callback) => {
              toFile(file.stream)
              .then((fileDate) => {
                 this.imageKit.files.upload({
                    file:fileDate , 
                    fileName:file.originalname , 
                    folder:'product' , 
                    useUniqueFileName:true
                }).then((res) => {callback(null , res)})
              }).catch(callback)
            },
            _removeFile :(req, file, callback) => {
                if (!file.fileId) {callback(null)}
                console.log("_removeFile of custom multer imageKit storage triggered")
                this.imageKit.files
                  .delete(file.fileId!)
                  .then(() => callback(null))
                  .catch(callback)
            },
        }
        
        return imageKitStorage
    }
    createFileAssetData(
      file:Express.Multer.File , 
      userId : number
     ):Omit<Prisma.AssetUncheckedCreateInput , 'productId'> {
        return {
           fileId : file.fileId! , 
           fileSizeInKB : Math.floor(file.size / 1024) ,
           ownerId : userId , 
           fileType : file.mimetype , 
           url : file.url!
        }
    }
    async deleteProductAsset(
      prismaTx: Prisma.TransactionClient, 
      userId:number , 
      productId:number ,
      sideEffects:SideEffectQueue
     ) {
      const whereClauses = {
          where:{
          productId , 
          ownerId: userId
        }
      } 
      const existingAssets = await  prismaTx.asset.findMany(whereClauses)

      await prismaTx.asset.deleteMany(whereClauses)

      existingAssets.forEach(asset => {
        sideEffects.add('delete imageKit file' , async () => {
          await this.imageKit.files.delete(asset.fileId)
        })
      })
    }
}

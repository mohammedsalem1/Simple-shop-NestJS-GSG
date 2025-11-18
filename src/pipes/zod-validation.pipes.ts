
import { PipeTransform, ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { ZodType  } from 'zod';

export class ZodValidationPipe<T> implements PipeTransform {
  constructor(private schema: ZodType<T>) {}

  transform(value: T, metadata: ArgumentMetadata) {
    try {
       
      const parsedValue = this.schema.parse(value);
      console.log(metadata) 
      console.log(parsedValue)
      return parsedValue;
    } catch (error) {
      throw new BadRequestException('Validation failed');
    }
  }
}

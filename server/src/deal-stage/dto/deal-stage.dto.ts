import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsArray,
  ArrayMinSize,
  IsInt,
  IsPositive,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateDealStageDto {
  @IsString()
  @IsNotEmpty({ message: 'Stage name is required' })
  @MaxLength(50, { message: 'Stage name must not exceed 50 characters' })
  @Transform(({ value }) => value?.trim())
  name: string;
}

export class UpdateDealStageDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Stage name cannot be empty' })
  @MaxLength(50)
  @Transform(({ value }) => value?.trim())
  name?: string;
}

export class ReorderDealStagesDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'orderedIds must not be empty' })
  @IsInt({ each: true, message: 'Each stage ID must be an integer' })
  @IsPositive({ each: true, message: 'Each stage ID must be a positive integer' })
  @Type(() => Number)
  orderedIds: number[];
}

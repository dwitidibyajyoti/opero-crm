import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsPositive,
  IsInt,
  MaxLength,
  IsISO8601,
  IsBoolean,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateDealDto {
  @IsString()
  @IsNotEmpty({ message: 'Deal title is required' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  @Transform(({ value }) => value?.trim())
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: 'Description must not exceed 2000 characters' })
  description?: string;

  @IsNumber({}, { message: 'Value must be a number' })
  @Min(0, { message: 'Deal value cannot be negative' })
  @Type(() => Number)
  value: number;

  @IsInt({ message: 'clientId must be an integer' })
  @IsPositive({ message: 'clientId must be a positive integer' })
  @Type(() => Number)
  clientId: number;

  @IsInt({ message: 'stageId must be an integer' })
  @IsPositive({ message: 'stageId must be a positive integer' })
  @Type(() => Number)
  stageId: number;

  @IsOptional()
  @IsISO8601({}, { message: 'startDate must be a valid ISO 8601 date string' })
  startDate?: string;

  @IsOptional()
  @IsISO8601({}, { message: 'dueDate must be a valid ISO 8601 date string' })
  dueDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000, { message: 'Notes must not exceed 5000 characters' })
  notes?: string;
}

export class UpdateDealDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Title cannot be empty' })
  @MaxLength(200)
  @Transform(({ value }) => value?.trim())
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  value?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  clientId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  stageId?: number;

  @IsOptional()
  @IsISO8601()
  startDate?: string;

  @IsOptional()
  @IsISO8601()
  dueDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string;

  @IsOptional()
  @IsBoolean({ message: 'archived must be a boolean' })
  archived?: boolean;
}

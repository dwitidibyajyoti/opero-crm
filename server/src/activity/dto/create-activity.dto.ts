import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  ArrayMaxSize,
  ValidateNested,
  IsIn,
  MaxLength,
  IsNumber,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AttachmentMetaDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fileName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  mimeType?: string;

  @IsOptional()
  @IsNumber()
  @Max(50 * 1024 * 1024, { message: 'File size exceeds 50MB limit' })
  size?: number;
}

export class AttachmentDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['file', 'image', 'document', 'link'], { message: 'Invalid attachment type' })
  type: string;

  @IsString()
  @IsNotEmpty({ message: 'Attachment value (S3 key or URL) is required' })
  @MaxLength(1000)
  value: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => AttachmentMetaDto)
  meta?: AttachmentMetaDto;
}

export class CreateActivityDto {
  @IsString()
  @IsNotEmpty({ message: 'entityType is required' })
  @IsIn(['deal', 'client', 'client_notes'], { message: 'entityType must be "deal", "client", or "client_notes"' })
  entityType: string;

  @IsString()
  @IsNotEmpty({ message: 'entityId is required' })
  @MaxLength(50)
  entityId: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000, { message: 'Message must not exceed 5000 characters' })
  message?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5, { message: 'Maximum 5 attachments per activity' })
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}

import {
  IsString,
  IsEmail,
  IsOptional,
  IsNotEmpty,
  MaxLength,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty({ message: 'Client name is required' })
  @MaxLength(150, { message: 'Client name must not exceed 150 characters' })
  @Transform(({ value }) => value?.trim())
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(20, { message: 'Phone must not exceed 20 characters' })
  @Matches(/^[+\d\s\-().]*$/, { message: 'Phone number contains invalid characters' })
  @Transform(({ value }) => value?.trim() || undefined)
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @MaxLength(254)
  @Transform(({ value }) => value?.trim().toLowerCase() || undefined)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150, { message: 'Company name must not exceed 150 characters' })
  @Transform(({ value }) => value?.trim() || undefined)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20, { message: 'GSTIN must not exceed 20 characters' })
  @Matches(/^[A-Z0-9]*$/, { message: 'GSTIN contains invalid characters' })
  @Transform(({ value }) => value?.trim().toUpperCase() || undefined)
  gstin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Address must not exceed 500 characters' })
  @Transform(({ value }) => value?.trim() || undefined)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: 'Notes must not exceed 2000 characters' })
  notes?: string;
}

export class UpdateClientDto extends CreateClientDto {}

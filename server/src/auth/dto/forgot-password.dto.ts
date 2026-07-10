import { IsEmail, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @MaxLength(254)
  @Transform(({ value }) => value?.trim().toLowerCase())
  email: string;
}

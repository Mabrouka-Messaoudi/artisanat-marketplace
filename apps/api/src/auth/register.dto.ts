import { IsString, Length, Matches } from 'class-validator';

export class RegisterDto {
  @Matches(/^\+216\d{8}$/, { message: 'phone: format +216XXXXXXXX' })
  phone!: string;

  @IsString()
  @Length(2, 80)
  fullName!: string;

  @IsString()
  @Length(8, 128)
  password!: string;
}

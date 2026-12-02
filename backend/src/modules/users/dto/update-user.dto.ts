import { IsEmail, IsNotEmpty, IsString, ValidateIf } from 'class-validator';

export class UpdateUserDto {
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsEmail()
  email?: string;

  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  password?: string;
}

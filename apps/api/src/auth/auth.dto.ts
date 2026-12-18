import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString, Length, MinLength } from "class-validator";

export class SendOtpDto {
  @ApiProperty({ example: "9000000004" })
  @IsString()
  phone!: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  deviceFingerprint!: string;
}

export class VerifyOtpDto extends SendOtpDto {
  @ApiProperty({ example: "123456", minLength: 6, maxLength: 6 })
  @IsString()
  @Length(6, 6)
  otp!: string;
}

export class RefreshDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  refreshToken?: string;
}

export class UpdateMeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 80)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 80)
  district?: string;

  @ApiPropertyOptional({ enum: ["en", "as"] })
  @IsOptional()
  @IsIn(["en", "as"])
  lang?: "en" | "as";
}

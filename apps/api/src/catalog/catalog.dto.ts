import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsHexColor, IsIn, IsInt, IsOptional, IsString, IsUUID, Length, Max, Min, ValidateIf } from "class-validator";
import { BATCH_LANGUAGES, cleanName, type BatchLanguage } from "./catalog.logic";

const MAX_RUPEES = 1_000_000;

/** Optional on a PATCH, but an explicit null is refused because the column needs a value. */
const IfSent = () => ValidateIf((_, value) => value !== undefined);

export class CreateBatchDto {
  @ApiProperty({ example: "ADRE 3.0 · Batch III" })
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(1, 120, { message: "Enter a batch name up to 120 characters." })
  name!: string;

  @ApiProperty({ example: "ADRE" })
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(1, 60, { message: "Enter an exam up to 60 characters." })
  exam!: string;

  @ApiProperty({ description: "What a student pays, in whole rupees." })
  @IsInt({ message: "Price must be a whole number of rupees." })
  @Min(1, { message: "Price must be at least ₹1." })
  @Max(MAX_RUPEES)
  price!: number;

  @ApiProperty({ description: "Struck-through price, in whole rupees. Not below the price." })
  @IsInt({ message: "MRP must be a whole number of rupees." })
  @Min(1, { message: "MRP must be at least ₹1." })
  @Max(MAX_RUPEES)
  mrp!: number;

  @ApiProperty({ enum: BATCH_LANGUAGES })
  @IsIn(BATCH_LANGUAGES)
  language!: BatchLanguage;
}

export class PatchBatchDto {
  @ApiPropertyOptional()
  @IfSent()
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(1, 120, { message: "Enter a batch name up to 120 characters." })
  name?: string;

  @ApiPropertyOptional()
  @IfSent()
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(1, 60, { message: "Enter an exam up to 60 characters." })
  exam?: string;

  @ApiPropertyOptional()
  @IfSent()
  @IsInt({ message: "Price must be a whole number of rupees." })
  @Min(1, { message: "Price must be at least ₹1." })
  @Max(MAX_RUPEES)
  price?: number;

  @ApiPropertyOptional()
  @IfSent()
  @IsInt({ message: "MRP must be a whole number of rupees." })
  @Min(1, { message: "MRP must be at least ₹1." })
  @Max(MAX_RUPEES)
  mrp?: number;

  @ApiPropertyOptional({ enum: BATCH_LANGUAGES })
  @IfSent()
  @IsIn(BATCH_LANGUAGES)
  language?: BatchLanguage;
}

export class CreateCourseDto {
  @ApiProperty()
  @IsUUID("all", { message: "Choose a batch." })
  batchId!: string;

  @ApiProperty({ example: "General Science" })
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(1, 120, { message: "Enter a course name up to 120 characters." })
  name!: string;

  @ApiPropertyOptional({ example: "সাধাৰণ বিজ্ঞান", nullable: true, description: "Name in Assamese." })
  @IsOptional()
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(0, 120)
  nameAs?: string | null;

  @ApiProperty()
  @IsUUID("all", { message: "Choose a teacher." })
  teacherId!: string;

  @ApiProperty({ example: "#1B60D8" })
  @IsHexColor()
  @Length(7, 7)
  color!: string;
}

/** A course cannot move to another batch: that would change who has access to it. */
export class PatchCourseDto {
  @ApiPropertyOptional()
  @IfSent()
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(1, 120, { message: "Enter a course name up to 120 characters." })
  name?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(({ value }) => cleanName(value))
  @IsString()
  @Length(0, 120)
  nameAs?: string | null;

  @ApiPropertyOptional()
  @IfSent()
  @IsUUID("all", { message: "Choose a teacher." })
  teacherId?: string;

  @ApiPropertyOptional()
  @IfSent()
  @IsHexColor()
  @Length(7, 7)
  color?: string;
}

import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsISO8601,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateIf,
} from "class-validator";

/** Optional on a PATCH, but an explicit null is refused. */
const IfSent = () => ValidateIf((_, value) => value !== undefined);

/** Admin adds a question to an existing mock. `options` is exactly four strings. */
export class AddQuestionDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  text!: string;

  @ApiProperty({ type: [String], description: "Exactly four option strings" })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  options!: string[];

  @ApiProperty({ description: "0-based index into options" })
  @IsInt()
  @Min(0)
  answerIdx!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  explanation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  difficulty?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}

export class PatchQuestionDto {
  @ApiPropertyOptional()
  @IfSent()
  @IsString()
  @MinLength(1)
  text?: string;

  @ApiPropertyOptional({ type: [String], description: "Exactly four option strings" })
  @IfSent()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  options?: string[];

  @ApiPropertyOptional({ description: "0-based. Cannot change once a student has started the mock." })
  @IfSent()
  @IsInt()
  @Min(0)
  answerIdx?: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  explanation?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  difficulty?: string | null;
}

/** When a mock can be taken and how it is marked. Null clears a time. */
export class PatchMockDto {
  @ApiPropertyOptional()
  @IfSent()
  @IsInt({ message: "Duration must be whole minutes." })
  @Min(1)
  @Max(300)
  minutes?: number;

  @ApiPropertyOptional({ description: "Marks lost for a wrong answer." })
  @IfSent()
  @IsNumber()
  @Min(0)
  @Max(1)
  negMark?: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsISO8601()
  opensAt?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsISO8601()
  closesAt?: string | null;
}

/** Student autosave + submit body. Values are 0..3 or null (untouched). */
export class SaveAnswersDto {
  @ApiProperty({ description: "questionId -> chosen option index (or null)" })
  @IsObject()
  answers!: Record<string, number | null>;
}

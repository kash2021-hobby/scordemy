import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsObject, IsOptional, IsString, Min, MinLength } from "class-validator";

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

/** Student autosave + submit body. Values are 0..3 or null (untouched). */
export class SaveAnswersDto {
  @ApiProperty({ description: "questionId -> chosen option index (or null)" })
  @IsObject()
  answers!: Record<string, number | null>;
}

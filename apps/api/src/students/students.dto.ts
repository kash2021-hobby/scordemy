import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString, IsUUID } from "class-validator";
import { PageQueryDto } from "../common/page.query";

export class StudentsQueryDto extends PageQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  batchId?: string;

  @ApiPropertyOptional({ enum: ["outstanding", "cleared", "expiring"] })
  @IsOptional()
  @IsIn(["outstanding", "cleared", "expiring"])
  status?: "outstanding" | "cleared" | "expiring";
}

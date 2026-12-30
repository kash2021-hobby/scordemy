import { Controller, Get, Module, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { AuthModule } from "../auth/auth.module";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { PrismaService } from "../prisma/prisma.service";
import { homeSections } from "./home.logic";

/** S02 · promo carousel and trending row. The admin screen that writes these rows is B11. */
@ApiTags("home")
@ApiBearerAuth()
@Controller("me/home")
@UseGuards(JwtAuthGuard)
export class HomeController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async get() {
    const rows = await this.prisma.homeItem.findMany({ where: { live: true }, orderBy: { position: "asc" } });
    return homeSections(rows, new Date());
  }
}

@Module({
  imports: [AuthModule],
  controllers: [HomeController],
})
export class HomeModule {}

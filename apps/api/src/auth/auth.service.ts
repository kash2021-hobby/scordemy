import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Prisma, Role, User } from "@prisma/client";
import type { AuthUser } from "../types";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { hashSecret, randomOtp, randomToken } from "./crypto";
import { OtpDeliveryService } from "./otp-delivery.service";
import {
  ACCESS_TTL_SECONDS,
  OTP_TTL_MS,
  OTP_WINDOW_MS,
  REFRESH_TTL_MS,
  decideSend,
  lockAfterFailure,
} from "./otp.logic";
import { normalizePhone } from "./phone";

const RESEND_AFTER_SECONDS = 30;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
    private readonly otpDelivery: OtpDeliveryService,
  ) {}

  async sendOtp(phoneInput: string, deviceFingerprint: string) {
    const phone = this.requirePhone(phoneInput);
    const now = new Date();
    const since = new Date(now.getTime() - OTP_WINDOW_MS);
    const [phoneSends, deviceSends, latest] = await Promise.all([
      this.prisma.otpChallenge.count({ where: { phone, createdAt: { gte: since } } }),
      this.prisma.otpChallenge.count({
        where: { deviceFingerprint, createdAt: { gte: since } },
      }),
      this.prisma.otpChallenge.findFirst({
        where: { phone },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    const decision = decideSend(Math.max(phoneSends, deviceSends), latest?.createdAt ?? null, now);
    if (!decision.ok) {
      throw new HttpException({ code: decision.code, message: decision.message }, HttpStatus.TOO_MANY_REQUESTS);
    }

    const code = randomOtp();
    await this.prisma.otpChallenge.create({
      data: {
        phone,
        codeHash: hashSecret(code, this.pepper()),
        deviceFingerprint,
        expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      },
    });

    await this.otpDelivery.send(phone, code);

    return { sent: true as const, resendAfterSeconds: RESEND_AFTER_SECONDS };
  }

  async verifyOtp(phoneInput: string, otp: string, deviceFingerprint: string, ip: string | null) {
    const phone = this.requirePhone(phoneInput);
    const now = new Date();
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, consumedAt: null },
      orderBy: { createdAt: "desc" },
    });

    if (!challenge) {
      throw new UnauthorizedException({ code: "OTP_INVALID", message: "That code is not valid." });
    }
    if (challenge.lockedUntil && challenge.lockedUntil > now) {
      throw new HttpException(
        { code: "OTP_LOCKED", message: "Too many tries. Wait 15 minutes." },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (challenge.expiresAt <= now) {
      throw new UnauthorizedException({ code: "OTP_EXPIRED", message: "That code has expired." });
    }
    if (challenge.deviceFingerprint !== deviceFingerprint) {
      throw new UnauthorizedException({ code: "OTP_INVALID", message: "That code is not valid." });
    }
    if (challenge.codeHash !== hashSecret(otp, this.pepper())) {
      const attempts = challenge.attempts + 1;
      const lockedUntil = lockAfterFailure(attempts, now);
      await this.prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts, lockedUntil },
      });
      if (lockedUntil) {
        throw new HttpException(
          { code: "OTP_LOCKED", message: "Too many tries. Wait 15 minutes." },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new UnauthorizedException({ code: "OTP_INVALID", message: "That code is not valid." });
    }

    await this.prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { consumedAt: now },
    });

    const existing = await this.prisma.user.findUnique({ where: { phone } });
    const user =
      existing ??
      (await this.prisma.user.create({
        data: {
          phone,
          role: Role.student,
          plan: "free",
          leadSource: "app_signup",
          lang: "en",
        },
      }));

    const session = await this.issueSession(user, deviceFingerprint);
    await this.prisma.login.create({
      data: { userId: user.id, device: deviceFingerprint, ip },
    });

    return { ...session, user: toAuthUser(user) };
  }

  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashSecret(refreshToken, this.pepper()) },
      include: { user: true },
    });
    const now = new Date();
    if (!row || row.revokedAt || row.expiresAt <= now) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    // Spend the token in one step so two requests at once cannot both use it.
    const spent = await this.prisma.refreshToken.updateMany({
      where: { id: row.id, revokedAt: null },
      data: { revokedAt: now },
    });
    if (spent.count === 0) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    const session = await this.issueSession(row.user, row.deviceFingerprint, false);
    return { ...session, user: toAuthUser(row.user) };
  }

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return { ok: true as const };
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hashSecret(refreshToken, this.pepper()), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true as const };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    return toAuthUser(user);
  }

  async updateMe(userId: string, patch: { name?: string; district?: string; lang?: "en" | "as" }) {
    const before = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!before) {
      throw new UnauthorizedException({ code: "UNAUTHORIZED", message: "Sign in required." });
    }
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: patch.name ?? undefined,
        district: patch.district ?? undefined,
        lang: patch.lang ?? undefined,
      },
    });
    await this.audit.write(
      userId,
      "user.profile_update",
      `user:${userId}`,
      profileSnapshot(before),
      profileSnapshot(user),
    );
    return toAuthUser(user);
  }

  private async issueSession(user: User, deviceFingerprint: string, revokeOtherStudentDevices = true) {
    const now = new Date();
    if (revokeOtherStudentDevices && user.role === Role.student) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });
    }
    const refreshToken = randomToken();
    const row = await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashSecret(refreshToken, this.pepper()),
        deviceFingerprint,
        expiresAt: new Date(now.getTime() + REFRESH_TTL_MS),
      },
    });
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, role: user.role, sid: row.id },
      { expiresIn: ACCESS_TTL_SECONDS },
    );
    return { accessToken, refreshToken };
  }

  private requirePhone(input: string): string {
    const phone = normalizePhone(input);
    if (!phone) {
      throw new HttpException(
        { code: "PHONE_INVALID", message: "Enter a valid Indian mobile number." },
        HttpStatus.BAD_REQUEST,
      );
    }
    return phone;
  }

  private pepper(): string {
    return this.config.getOrThrow<string>("OTP_PEPPER");
  }
}

function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    district: user.district,
    role: user.role,
    plan: user.plan,
    lang: user.lang,
  };
}

function profileSnapshot(user: User): Prisma.InputJsonValue {
  return { name: user.name, district: user.district, lang: user.lang };
}

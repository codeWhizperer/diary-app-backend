import { Module } from '@nestjs/common';
import { DiaryController } from '../diary/controller/diary.controller';
import { DiaryService } from './services/diary.service';
import { DrizzleModule } from '../drizzle/drizzle.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DrizzleModule, AuthModule], // AuthModule for JwtAuthGuard
  controllers: [DiaryController],
  providers: [DiaryService],
})
export class DiaryModule {}
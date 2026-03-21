import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { DiaryService } from '../services/diary.service';
import { CreateDiaryDto } from '../dto/create-diary.dto';
import { UpdateDiaryDto } from '../dto/update-diary.dto';
import { JwtAuthGuard } from '../../auth/guard/auth.guard';
import { CurrentUser } from '../../auth/decorator/current-user.decorator';

/**
 * @title DiaryController
 * @notice Handles all HTTP requests for diary entry management.
 * @dev All routes are protected by JwtAuthGuard. The authenticated user's
 * ID is extracted from the JWT token via the CurrentUser decorator and
 * passed to the service layer — never trusted from the request body.
 */
@Controller('diary')
@UseGuards(JwtAuthGuard) // protects all routes in this controller
export class DiaryController {
  constructor(private readonly diaryService: DiaryService) {}

  /**
   * @notice Creates a new diary entry for the authenticated user.
   * @route POST /diary
   */
  @Post()
  addNewDiaryEntry(
    @Body() dto: CreateDiaryDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.diaryService.addNewDiaryEntry(user.id, dto);
  }

  /**
   * @notice Retrieves all diary entries for the authenticated user.
   * @route GET /diary
   */
  @Get()
  getAllDiaryEntry(@CurrentUser() user: { id: string; email: string }) {
    return this.diaryService.getAllDiaryEntry(user.id);
  }

  /**
   * @notice Retrieves a single diary entry by ID.
   * @route GET /diary/:id
   */
  @Get(':id')
  getOneDiaryEntry(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.diaryService.getOneDiaryEntry(user.id, id);
  }

  /**
   * @notice Updates an existing diary entry by ID.
   * @route PATCH /diary/:id
   */
  @Patch(':id')
  updateDiaryEntry(
    @Param('id') id: string,
    @Body() dto: UpdateDiaryDto,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.diaryService.updateDiaryEntry(user.id, id, dto);
  }

  /**
   * @notice Soft deletes a diary entry by ID.
   * @route DELETE /diary/:id
   */
  @Delete(':id')
  deleteDiaryEntry(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; email: string },
  ) {
    return this.diaryService.deleteDiaryEntry(user.id, id);
  }
}

import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider';
import * as schema from '../../drizzle/schema';
import { CreateDiaryDto } from '../dto/create-diary.dto';
import { diary } from '../../drizzle/schema';
import { and, desc, eq, isNull } from 'drizzle-orm';
import {
  DiaryListResponseDto,
  DiaryResponseDto,
} from '../dto/diary-response.dto';
import { UpdateDiaryDto } from '../dto/update-diary.dto';

/**
 * @title DiaryService
 * @notice Handles all business logic for diary entry management.
 * @dev All methods scope queries to the authenticated user's ID to prevent
 * unauthorized access to other users' entries. Deletion is implemented
 * as a soft delete by setting the deleted_at timestamp.
 */
@Injectable()
export class DiaryService {
  constructor(
    @Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>,
  ) {}

  /**
   * @notice Creates a new diary entry for the authenticated user.
   * @dev Inserts a new row into the diary table and returns the created entry.
   * The created_on timestamp is set automatically by the database default.
   * @param userId: The ID of the authenticated user creating the entry.
   * @param dto: The data transfer object containing title and description.
   * @returns The newly created diary entry formatted as DiaryResponseDto.
   */
  async addNewDiaryEntry(
    userId: string,
    dto: CreateDiaryDto,
  ): Promise<DiaryResponseDto> {
    const [newEntry] = await this.db
      .insert(diary)
      .values({
        title: dto.title,
        description: dto.description,
        user_id: userId,
      })
      .returning();
    return this.formatDiary(newEntry);
  }

  /**
   * @notice Retrieves a single diary entry by ID for the authenticated user.
   * @dev Filters by both entry ID and user ID to ensure users can only
   * access their own entries. Excludes soft deleted entries via isNull check.
   * @param userId: The ID of the authenticated user.
   * @param id: The UUID of the diary entry to retrieve.
   * @returns The diary entry formatted as DiaryResponseDto.
   * @throws NotFoundException if the entry does not exist, belongs to another
   * user, or has been soft deleted.
   */
  async getOneDiaryEntry(
    userId: string,
    id: string,
  ): Promise<DiaryResponseDto> {
    const [result] = await this.db
      .select()
      .from(diary)
      .where(
        and(
          eq(diary.id, id),
          eq(diary.user_id, userId),
          isNull(diary.deleted_at),
        ),
      );

    if (!result) {
      throw new NotFoundException('Diary entry not found');
    }
    return this.formatDiary(result);
  }

  /**
   * @notice Retrieves all diary entries belonging to the authenticated user.
   * @dev Excludes soft deleted entries and orders results by created_on
   * in descending order so the latest entries appear first.
   * @param userId: The ID of the authenticated user.
   * @returns An object containing an array of diary entries and the total count.
   */
  async getAllDiaryEntry(userId: string): Promise<DiaryListResponseDto> {
    const result = await this.db
      .select()
      .from(diary)
      .where(and(eq(diary.user_id, userId), isNull(diary.deleted_at)))
      .orderBy(desc(diary.created_on));

    return {
      data: result.map((entry) => this.formatDiary(entry)),
      total: result.length,
    };
  }

  /**
   * @notice Updates an existing diary entry for the authenticated user.
   * @dev First verifies the entry exists and belongs to the user by calling
   * getOneDiaryEntry. Then applies partial updates from the DTO and sets
   * updated_at to the current timestamp.
   * @param userId: The ID of the authenticated user.
   * @param id: The UUID of the diary entry to update.
   * @param dto: The data transfer object containing the fields to update.
   * @returns The updated diary entry formatted as DiaryResponseDto.
   * @throws NotFoundException if the entry does not exist or belongs to
   * another user.
   */
  async updateDiaryEntry(
    userId: string,
    id: string,
    dto: UpdateDiaryDto,
  ): Promise<DiaryResponseDto> {
    await this.getOneDiaryEntry(userId, id);

    const [updated] = await this.db
      .update(diary)
      .set({
        ...dto,
        updated_at: new Date(),
      })
      .where(
        and(
          eq(diary.id, id),
          eq(diary.user_id, userId),
          isNull(diary.deleted_at),
        ),
      )
      .returning();

    return this.formatDiary(updated);
  }

  /**
   * @notice Soft deletes a diary entry for the authenticated user.
   * @dev Rather than permanently removing the record, sets the deleted_at
   * timestamp to the current time. The entry will no longer appear in
   * queries since all read operations filter out non-null deleted_at values.
   * @param userId: The ID of the authenticated user.
   * @param id: The UUID of the diary entry to delete.
   * @returns A success message confirming the deletion.
   * @throws NotFoundException if the entry does not exist or belongs to
   * another user.
   */
  async deleteDiaryEntry(
    userId: string,
    id: string,
  ): Promise<{ message: string }> {
    await this.getOneDiaryEntry(userId, id);

    await this.db
      .update(diary)
      .set({
        deleted_at: new Date(),
      })
      .where(and(eq(diary.id, id), eq(diary.user_id, userId)));

    return { message: 'Diary entry deleted successfully' };
  }

  /**
   * @notice Formats a raw database diary record into a DiaryResponseDto.
   * @dev Used internally by all service methods to ensure a consistent
   * response shape is returned to the controller layer.
   * @param diary: The raw diary record returned from the database.
   * @returns A formatted DiaryResponseDto object.
   */
  private formatDiary(diary: any): DiaryResponseDto {
    return {
      id: diary.id,
      title: diary.title,
      description: diary.description,
      user_id: diary.user_id,
      created_on: diary.created_on,
      updated_at: diary.updated_at,
      deleted_at: diary.deleted_at,
    };
  }
}

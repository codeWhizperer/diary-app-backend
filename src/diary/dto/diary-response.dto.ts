export class DiaryResponseDto {
    id: string;
    title: string;
    description: string;
    user_id: string;
    created_on: Date | null;
    updated_at: Date | null;
    deleted_at: Date | null;
  }
  
  export class DiaryListResponseDto {
    data: DiaryResponseDto[];
    total: number;
  }
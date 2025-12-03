export interface Branch {
  id: number;
  name: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBranchDto {
  name: string;
  address?: string;
}

export interface UpdateBranchDto {
  name?: string;
  address?: string;
}
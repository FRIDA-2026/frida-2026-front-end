export interface DatasetOwner {
  first_name: string;
  last_name: string;
  orcid_id: string;
}

export interface DatasetUploader {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
}

export interface Dataset {
  id: number;
  title: string;
  abstract: string;
  description: string;
  keywords: string[];
  keywords_number: number;
  owners: DatasetOwner[];
  owners_number: number;
  image_url: string;
  uploaded_by: DatasetUploader;
  is_deleted: boolean;
}

export interface PaginatedDatasetResponse {
  total: number;
  limit: number;
  offset: number;
  items: Dataset[];
}
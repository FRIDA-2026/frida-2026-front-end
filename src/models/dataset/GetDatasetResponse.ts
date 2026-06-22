import { UserDataset } from "../user";
import { Owner } from "./Owner";

export interface GetDatasetResponse {
  id: number,
  title: string,
  abstract: string,
  description: string,
  keywords: string[],
  keywords_number: number,
  owners: Owner[],
  owners_number: number,
  image_url?: string,
  uploaded_by: UserDataset,
  is_deleted: boolean,
  status: string,
  anonymization_algorithm?: string,
}
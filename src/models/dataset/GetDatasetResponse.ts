import { User } from "../user";
import { Owner } from "./Owner";

export interface GetDatasetResponse {
  id: number,
  title: string,
  abstract: string,
  description: string,
  keywords: string[],
  keywords_number: string,
  owners: Owner[],
  owners_number: number,
  image_url: string,
  uploaded_by: User,
  is_deleted: boolean,
  anonymization_algorithm?: string | null,
}
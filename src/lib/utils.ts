import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDatasetImageUrl(imageUrl?: string): string | null {
  if (!imageUrl) return null;

  const rawBackendUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV !== 'production' ? 'http://localhost:8000' : '');
  const cleanBackendUrl = rawBackendUrl.replace(/\/$/, '');

  let safeImageUrl = imageUrl;
  if (safeImageUrl.includes('host.docker.internal')) {
    safeImageUrl = safeImageUrl.replace('host.docker.internal', 'localhost');
  }

  return /^https?:\/\//i.test(safeImageUrl)
    ? safeImageUrl
    : `${cleanBackendUrl}${safeImageUrl.startsWith('/') ? '' : '/'}${safeImageUrl}`;
}

export function formatAnonymizationMethod(value?: string): string {
  if (!value || !value.trim()) return 'Not informed';

  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function resolveDisplayMethod(dataset: GetDatasetResponse): string {
  if (dataset.status === DatasetStatus.metadata_only)
    return 'Awaiting dataset upload';
  if (dataset.status === DatasetStatus.processing)
    return 'Processing algorithm details...';

  return formatAnonymizationMethod(dataset.anonymization_algorithm);
}

export function canOpenAnonymization(status: DatasetStatus): boolean {
  return (
    status === DatasetStatus.metadata_only || status === DatasetStatus.uploaded
  );
}

export function anonymizationLabel(status: DatasetStatus): string {
  return status === DatasetStatus.uploaded ? 'Anonymize' : 'Upload & Anonymize';
}

export function formatDatasetOwners(
  owners: GetDatasetResponse['owners'],
): string[] {
  return owners.map((owner) => {
    const fullName = [owner.first_name, owner.last_name]
      .filter(Boolean)
      .join(' ')
      .trim();
    return owner.orcid_id ? `${fullName} - ${owner.orcid_id}` : fullName;
  });
}

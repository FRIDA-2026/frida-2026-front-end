export function getCertificateFileUrl(certificateId: number, download = false) {
  const query = download ? '?download=true' : '';
  return `/api/certificates/${certificateId}/file${query}`;
}

export async function downloadCertificate(certificateId: number) {
  const url = getCertificateFileUrl(certificateId, true);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to download certificate.');
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `certificate-${certificateId}.pdf`;
  link.hidden = true;

  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

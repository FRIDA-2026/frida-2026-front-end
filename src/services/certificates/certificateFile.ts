export function getCertificateFileUrl(certificateId: number, download = false) {
  const query = download ? '?download=true' : '';
  return `/api/certificates/${certificateId}/file${query}`;
}

export function downloadCertificate(certificateId: number) {
  const link = document.createElement('a');
  link.href = getCertificateFileUrl(certificateId, true);
  link.download = '';
  link.hidden = true;

  document.body.appendChild(link);
  link.click();
  link.remove();
}

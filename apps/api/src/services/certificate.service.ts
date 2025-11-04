import { prisma } from '@adify/database';

export class CertificateService {
  async getCertificate(id: string) {
    return await prisma.certificate.findUnique({ where: { id } });
  }

  async verifyCertificate(certificateId: string) {
    const cert = await prisma.certificate.findUnique({
      where: { certificateId },
      include: { tile: true, owner: { select: { handle: true, displayName: true } } },
    });
    return { valid: !!cert && cert.status === 'ISSUED', certificate: cert };
  }

  async downloadCertificate(id: string) {
    // TODO: Generate or fetch PDF from storage
    return Buffer.from('PDF content');
  }

  async generateCertificate(tileId: string, orderId: string) {
    // TODO: Generate PDF, JSON, QR code
    // TODO: Upload to CDN
    // TODO: Create certificate record
    return { certificateId: 'cert-id' };
  }
}

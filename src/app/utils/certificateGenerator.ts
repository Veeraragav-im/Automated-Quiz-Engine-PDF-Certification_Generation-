// ============================================================
// PDF Certificate Generator using jsPDF
// ============================================================

import { jsPDF } from 'jspdf';

interface CertificateData {
  userName: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
  completionDate: string;
  certificateId: string;
}

export function generateCertificatePDF(data: CertificateData): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297;
  const H = 210;

  // Background gradient simulation
  doc.setFillColor(15, 23, 42); // dark navy
  doc.rect(0, 0, W, H, 'F');

  // Outer border - gold
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(3);
  doc.rect(10, 10, W - 20, H - 20, 'S');

  // Inner border
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1);
  doc.rect(15, 15, W - 30, H - 30, 'S');

  // Gold decorative corners
  const drawCorner = (x: number, y: number, flip: boolean) => {
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(2);
    const size = 15;
    if (flip) {
      doc.line(x, y, x - size, y);
      doc.line(x, y, x, y - size);
    } else {
      doc.line(x, y, x + size, y);
      doc.line(x, y, x, y + size);
    }
  };
  drawCorner(20, 20, false);
  drawCorner(W - 20, 20, true);
  drawCorner(20, H - 20, false);
  drawCorner(W - 20, H - 20, true);

  // Certificate header
  doc.setTextColor(212, 175, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('-- CERTIFICATE OF ACHIEVEMENT --', W / 2, 32, { align: 'center' });

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(34);
  doc.setFont('helvetica', 'bold');
  doc.text('CERTIFICATE', W / 2, 55, { align: 'center' });

  doc.setTextColor(212, 175, 55);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text('of Completion', W / 2, 65, { align: 'center' });

  // Separator line
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.line(50, 70, W - 50, 70);

  // Presented to
  doc.setTextColor(180, 180, 200);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('This is to certify that', W / 2, 82, { align: 'center' });

  // Recipient name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(30);
  doc.setFont('helvetica', 'bold');
  doc.text(data.userName, W / 2, 98, { align: 'center' });

  // Name underline
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1);
  const nameWidth = doc.getTextWidth(data.userName);
  doc.line(W / 2 - nameWidth / 2 - 5, 101, W / 2 + nameWidth / 2 + 5, 101);

  // Achievement text
  doc.setTextColor(180, 180, 200);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('has successfully completed the quiz and demonstrated proficiency in', W / 2, 112, { align: 'center' });

  // Quiz title
  doc.setTextColor(99, 179, 237);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(`"${data.quizTitle}"`, W / 2, 124, { align: 'center' });

  // Score
  const scorePercent = Math.round((data.score / data.totalQuestions) * 100);
  doc.setTextColor(74, 222, 128);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`Score: ${data.score}/${data.totalQuestions} (${scorePercent}%)`, W / 2, 136, { align: 'center' });

  // Separator
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.line(50, 142, W - 50, 142);

  // Bottom info: date, cert id, signature
  const bottomY = 160;

  // Date section
  doc.setTextColor(180, 180, 200);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Date of Completion', 70, bottomY - 5, { align: 'center' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(data.completionDate, 70, bottomY + 2, { align: 'center' });
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.line(40, bottomY + 5, 100, bottomY + 5);

  // Signature
  doc.setTextColor(180, 180, 200);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Authorized Signature', W / 2, bottomY - 5, { align: 'center' });
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('QuizCert Engine', W / 2, bottomY + 2, { align: 'center' });
  doc.setDrawColor(212, 175, 55);
  doc.line(W / 2 - 40, bottomY + 5, W / 2 + 40, bottomY + 5);

  // Certificate ID
  doc.setTextColor(180, 180, 200);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Certificate ID', W - 70, bottomY - 5, { align: 'center' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(data.certificateId, W - 70, bottomY + 2, { align: 'center' });
  doc.setDrawColor(212, 175, 55);
  doc.line(W - 100, bottomY + 5, W - 40, bottomY + 5);

  // Seal / Badge
  doc.setFillColor(212, 175, 55);
  doc.circle(W / 2, H - 20, 8, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('VERIFIED', W / 2, H - 19.5, { align: 'center' });

  // Footer
  doc.setTextColor(100, 100, 120);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('This certificate is issued by QuizCert Engine | quiz-cert-engine.com', W / 2, H - 8, { align: 'center' });

  // Save
  doc.save(`Certificate_${data.certificateId}.pdf`);
}

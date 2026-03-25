// ============================================================
// certificate-generator.js - PDF Certificate Generator
// Uses jsPDF to generate certificates
// ============================================================

const { jsPDF } = require('jspdf');

function generateCertificatePDF({ userName, quizTitle, score, totalQuestions, completionDate, certificateId }) {
  const doc = new jsPDF();

  // Set font
  doc.setFont('helvetica', 'bold');

  // Title
  doc.setFontSize(24);
  doc.text('Certificate of Completion', 105, 50, { align: 'center' });

  // Subtitle
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text('This certifies that', 105, 80, { align: 'center' });

  // User Name
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(userName, 105, 100, { align: 'center' });

  // Has successfully completed
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text('has successfully completed the quiz:', 105, 120, { align: 'center' });

  // Quiz Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(quizTitle, 105, 140, { align: 'center' });

  // Score
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  const percentage = Math.round((score / totalQuestions) * 100);
  doc.text(`Score: ${score}/${totalQuestions} (${percentage}%)`, 105, 160, { align: 'center' });

  // Date
  doc.text(`Completion Date: ${completionDate}`, 105, 180, { align: 'center' });

  // Certificate ID
  doc.setFontSize(12);
  doc.text(`Certificate ID: ${certificateId}`, 105, 200, { align: 'center' });

  // Signature
  doc.text('QuizCert Engine', 105, 230, { align: 'center' });

  return doc.output('arraybuffer');
}

module.exports = { generateCertificatePDF };
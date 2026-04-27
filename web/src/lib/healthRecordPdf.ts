import jsPDF from 'jspdf';
import type { MedicalHistoryRecord } from '@/lib/healthRecordData';

export function generateHealthRecordPdf(record: MedicalHistoryRecord): Blob {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(18, 24, 38);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Amrit Sparsh - Full Medical History', 14, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, 20);

  let y = 38;

  const writeSection = (title: string, lines: string[]) => {
    doc.setFillColor(240, 244, 248);
    doc.roundedRect(12, y - 6, pageWidth - 24, 8, 2, 2, 'F');
    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(title, 14, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    lines.forEach((line) => {
      if (y > 280) {
        doc.addPage();
        y = 16;
      }
      doc.text(`- ${line}`, 16, y);
      y += 6;
    });
    y += 4;
  };

  writeSection('Patient Identity', [
    `Name: ${record.name}`,
    `Blood Group: ${record.bloodGroup}`,
    `ABHA: ${record.abha}`,
    `ID: ${record.id}`,
  ]);

  writeSection('Vitals', record.vitals.map((v) => `${v.label}: ${v.value}`));
  writeSection('Allergies', record.allergies);
  writeSection(
    'Reports',
    record.reports.map((r) => `${r.title} (${r.date}) - ${r.status}: ${r.summary}`),
  );
  writeSection(
    'Prescriptions',
    record.prescriptions.map((p) => `${p.medicine} ${p.dosage}, ${p.timing} (Since ${p.startDate})`),
  );
  writeSection('Doctor Notes', record.doctorNotes);

  return doc.output('blob');
}

import { jsPDF } from 'jspdf';
import { MedicalProfile } from './emergencyData';

export function generateEmergencyMedicalPdf(profile: MedicalProfile, hospitalName: string) {
  const doc = new jsPDF();
  const now = new Date().toLocaleString('en-IN');

  doc.setFillColor(220, 38, 38);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('AMRIT SPARSH EMERGENCY MEDICAL RECORD', 14, 18);

  doc.setTextColor(20, 20, 20);
  doc.setFontSize(12);
  let y = 42;
  const line = (label: string, value: string) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, 14, y);
    doc.setFont('helvetica', 'normal');
    doc.text(value || 'Not available', 58, y);
    y += 8;
  };

  line('Student Name', profile.patientName);
  line('Blood Group', profile.bloodGroup);
  line('ABHA ID', profile.abhaId);
  line('Current Hospital', hospitalName);
  line('Generated At', now);

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Critical Allergies', 14, y);
  y += 8;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(profile.allergies.join(', ') || 'None recorded', 14, y);

  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Medical History', 14, y);
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  profile.diseases.forEach((disease) => {
    doc.text(`- ${disease.name} (${disease.type}, ${disease.severity}, since ${disease.since})`, 14, y);
    y += 6;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Prescriptions', 14, y);
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  profile.currentMedications.forEach((medicine) => {
    doc.text(`- ${medicine.name} ${medicine.dosage}, ${medicine.frequency}, since ${medicine.since}`, 14, y);
    y += 6;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Reports', 14, y);
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  profile.reports.forEach((report) => {
    doc.text(`- ${report.name} | ${report.type} | ${report.date} | ${report.status}`, 14, y);
    y += 6;
  });

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Access is restricted to the receiving hospital and configured emergency contact. Link expires in 10 minutes.', 14, 285);

  return Buffer.from(doc.output('arraybuffer'));
}


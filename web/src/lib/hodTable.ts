export type HodRecord = {
  college_name: string;
  department: string;
  hod_email: string;
  hod_whatsapp_number: string;
  hod_name: string;
};

export const HOD_TABLE: HodRecord[] = [
  {
    college_name: 'VITM',
    department: 'CSE',
    hod_email: 'ajaysharmacpschool@gmail.com',
    hod_whatsapp_number: '9685813132',
    hod_name: 'HOD CSE',
  },
  {
    college_name: 'VITM',
    department: 'ECE',
    hod_email: 'ece.hod@example.edu',
    hod_whatsapp_number: '9000000001',
    hod_name: 'HOD ECE',
  },
  {
    college_name: 'IIT Indore',
    department: 'CSE',
    hod_email: 'cse.hod@example.edu',
    hod_whatsapp_number: '9000000002',
    hod_name: 'HOD Computer Science',
  },
  {
    college_name: 'IIT Indore',
    department: 'Mechanical',
    hod_email: 'me.hod@example.edu',
    hod_whatsapp_number: '9000000003',
    hod_name: 'HOD Mechanical',
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function findHod(collegeName: string, department: string) {
  const college = normalize(collegeName);
  const dept = normalize(department);
  return HOD_TABLE.find(
    (row) => normalize(row.college_name) === college && normalize(row.department) === dept
  );
}

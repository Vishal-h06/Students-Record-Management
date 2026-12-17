import { AttendanceRecord, SerializedAttendanceRecord } from './AttendanceRecord';
import { Student, StudentInput } from './Student';
import { SerializedSubjectMark, SubjectMark } from './SubjectMark';

interface SeedStudentBlueprint {
  profile: StudentInput;
  presentCount: number; // out of 10 recent sessions
  marks: Array<{
    subjectName: string;
    maxMarks: number;
    obtainedMarks: number;
  }>;
}

const SEED_BLUEPRINTS: SeedStudentBlueprint[] = [
  {
    profile: {
      fullName: 'Aarav Kulkarni',
      usn: '1AM23CS014',
      email: 'aarav.kulkarni@amcec.edu.in',
      phone: '9845123401',
      department: 'CSE',
      semester: 5,
      dateOfBirth: '2005-04-12',
      gender: 'Male',
      bloodGroup: 'O+',
      admissionQuota: 'KCET',
      academicBatch: '2023–2027',
      guardianName: 'Rajesh Kulkarni',
      guardianPhone: '9845098765',
      address: '#42, Bannerghatta Main Rd, Gottigere, Bengaluru 560083',
    },
    presentCount: 9,
    marks: [
      { subjectName: 'Software Engineering (BCS501)', maxMarks: 100, obtainedMarks: 92 },
      { subjectName: 'Computer Networks (BCS502)', maxMarks: 100, obtainedMarks: 88 },
      { subjectName: 'Theory of Computation (BCS503)', maxMarks: 100, obtainedMarks: 94 },
    ],
  },
  {
    profile: {
      fullName: 'Ananya Deshmukh',
      usn: '1AM23IS027',
      email: 'ananya.deshmukh@amcec.edu.in',
      phone: '9900234512',
      department: 'ISE',
      semester: 5,
      dateOfBirth: '2005-08-23',
      gender: 'Female',
      bloodGroup: 'A+',
      admissionQuota: 'COMEDK',
      academicBatch: '2023–2027',
      guardianName: 'Suresh Deshmukh',
      guardianPhone: '9900112233',
      address: '#18, 2nd Cross, JP Nagar 7th Phase, Bengaluru 560078',
    },
    presentCount: 8,
    marks: [
      { subjectName: 'Software Engineering & PM (BIS501)', maxMarks: 100, obtainedMarks: 84 },
      { subjectName: 'Computer Networks (BIS502)', maxMarks: 100, obtainedMarks: 81 },
      { subjectName: 'Database Management Systems (BIS503)', maxMarks: 100, obtainedMarks: 86 },
    ],
  },
  {
    profile: {
      fullName: 'Rohan Gowda',
      usn: '1AM22EC041',
      email: 'rohan.gowda@amcec.edu.in',
      phone: '9740345623',
      department: 'ECE',
      semester: 7,
      dateOfBirth: '2004-01-19',
      gender: 'Male',
      bloodGroup: 'B+',
      admissionQuota: 'KCET',
      academicBatch: '2022–2026',
      guardianName: 'Mahesh Gowda',
      guardianPhone: '9740998877',
      address: '#105, Bilekahalli, Bannerghatta Rd, Bengaluru 560076',
    },
    presentCount: 6,
    marks: [
      { subjectName: 'Embedded Systems (BEC701)', maxMarks: 100, obtainedMarks: 62 },
      { subjectName: 'VLSI Design (BEC702)', maxMarks: 100, obtainedMarks: 58 },
      { subjectName: 'Wireless Communication (BEC703)', maxMarks: 100, obtainedMarks: 65 },
    ],
  },
  {
    profile: {
      fullName: 'Meera Nair',
      usn: '1AM24AI009',
      email: 'meera.nair@amcec.edu.in',
      phone: '9611456734',
      department: 'AI & ML',
      semester: 3,
      dateOfBirth: '2006-06-05',
      gender: 'Female',
      bloodGroup: 'AB+',
      admissionQuota: 'KCET',
      academicBatch: '2024–2028',
      guardianName: 'Vinod Nair',
      guardianPhone: '9611887766',
      address: '#74, Hulimavu Gate, Bannerghatta Rd, Bengaluru 560076',
    },
    presentCount: 10,
    marks: [
      { subjectName: 'Mathematics for AI (BAI301)', maxMarks: 100, obtainedMarks: 91 },
      { subjectName: 'Data Structures & Applications (BAI302)', maxMarks: 100, obtainedMarks: 95 },
      { subjectName: 'Digital Design & Computer Org (BAI303)', maxMarks: 100, obtainedMarks: 89 },
    ],
  },
  {
    profile: {
      fullName: 'Karthik Shetty',
      usn: '1AM22ME018',
      email: 'karthik.shetty@amcec.edu.in',
      phone: '9886567845',
      department: 'ME',
      semester: 7,
      dateOfBirth: '2004-09-30',
      gender: 'Male',
      bloodGroup: 'O-',
      admissionQuota: 'COMEDK',
      academicBatch: '2022–2026',
      guardianName: 'Prakash Shetty',
      guardianPhone: '9886123498',
      address: '#29, Begur Main Rd, Hongasandra, Bengaluru 560068',
    },
    presentCount: 8,
    marks: [
      { subjectName: 'Control Engineering (BME701)', maxMarks: 100, obtainedMarks: 73 },
      { subjectName: 'Finite Element Methods (BME702)', maxMarks: 100, obtainedMarks: 76 },
      { subjectName: 'Mechatronics (BME703)', maxMarks: 100, obtainedMarks: 71 },
    ],
  },
  {
    profile: {
      fullName: 'Sneha Patil',
      usn: '1AM21CV032',
      email: 'sneha.patil@amcec.edu.in',
      phone: '9980678956',
      department: 'Civil',
      semester: 8,
      dateOfBirth: '2003-11-14',
      gender: 'Female',
      bloodGroup: 'B-',
      admissionQuota: 'KCET',
      academicBatch: '2021–2025',
      guardianName: 'Basavaraj Patil',
      guardianPhone: '9980554433',
      address: '#11, Arekere MICO Layout, Bengaluru 560076',
    },
    presentCount: 9,
    marks: [
      { subjectName: 'Quantity Surveying & Contracts (BCV801)', maxMarks: 100, obtainedMarks: 82 },
      { subjectName: 'Design of Steel Structures (BCV802)', maxMarks: 100, obtainedMarks: 79 },
      { subjectName: 'Environmental Engineering (BCV803)', maxMarks: 100, obtainedMarks: 85 },
    ],
  },
  {
    profile: {
      fullName: 'Vikram Reddy',
      usn: '1AM24CS052',
      email: 'vikram.reddy@amcec.edu.in',
      phone: '9448789067',
      department: 'CSE',
      semester: 3,
      dateOfBirth: '2006-02-27',
      gender: 'Male',
      bloodGroup: 'A-',
      admissionQuota: 'Management',
      academicBatch: '2024–2028',
      guardianName: 'Narasimha Reddy',
      guardianPhone: '9448223344',
      address: '#88, Kalkere Village Rd, Bannerghatta, Bengaluru 560083',
    },
    presentCount: 7,
    marks: [
      { subjectName: 'Mathematics for CS (BCS301)', maxMarks: 100, obtainedMarks: 54 },
      { subjectName: 'Operating Systems (BCS302)', maxMarks: 100, obtainedMarks: 59 },
      { subjectName: 'Data Structures (BCS303)', maxMarks: 100, obtainedMarks: 52 },
    ],
  },
  {
    profile: {
      fullName: 'Divya Sharma',
      usn: '1AM23AI036',
      email: 'divya.sharma@amcec.edu.in',
      phone: '9844890178',
      department: 'AI & ML',
      semester: 5,
      dateOfBirth: '2005-07-08',
      gender: 'Female',
      bloodGroup: 'O+',
      admissionQuota: 'COMEDK',
      academicBatch: '2023–2027',
      guardianName: 'Anil Sharma',
      guardianPhone: '9844332211',
      address: '#56, BTM Layout 2nd Stage, Bengaluru 560076',
    },
    presentCount: 9,
    marks: [
      { subjectName: 'Machine Learning (BAI501)', maxMarks: 100, obtainedMarks: 86 },
      { subjectName: 'Deep Learning Foundations (BAI502)', maxMarks: 100, obtainedMarks: 83 },
      { subjectName: 'Computer Vision (BAI503)', maxMarks: 100, obtainedMarks: 80 },
    ],
  },
  {
    profile: {
      fullName: 'Siddharth Rao',
      usn: '1AM22IS019',
      email: 'siddharth.rao@amcec.edu.in',
      phone: '9945901289',
      department: 'ISE',
      semester: 6,
      dateOfBirth: '2003-12-03',
      gender: 'Male',
      bloodGroup: 'AB-',
      admissionQuota: 'Lateral Entry',
      academicBatch: '2022–2026',
      guardianName: 'Venkatesh Rao',
      guardianPhone: '9945776655',
      address: '#19, Konanakunte Cross, Kanakapura Rd, Bengaluru 560062',
    },
    presentCount: 8,
    marks: [
      { subjectName: 'Cloud Computing (BIS601)', maxMarks: 100, obtainedMarks: 75 },
      { subjectName: 'Information Security (BIS602)', maxMarks: 100, obtainedMarks: 72 },
      { subjectName: 'Web Technology (BIS603)', maxMarks: 100, obtainedMarks: 78 },
    ],
  },
  {
    profile: {
      fullName: 'Pooja Hegde',
      usn: '1AM23EC058',
      email: 'pooja.hegde@amcec.edu.in',
      phone: '9739012390',
      department: 'ECE',
      semester: 4,
      dateOfBirth: '2005-05-21',
      gender: 'Female',
      bloodGroup: 'B+',
      admissionQuota: 'KCET',
      academicBatch: '2023–2027',
      guardianName: 'Ganapathi Hegde',
      guardianPhone: '9739445566',
      address: '#33, Electronic City Phase 1, Bengaluru 560100',
    },
    presentCount: 8,
    marks: [
      { subjectName: 'Analog Circuits (BEC401)', maxMarks: 100, obtainedMarks: 71 },
      { subjectName: 'Signals & Systems (BEC402)', maxMarks: 100, obtainedMarks: 68 },
      { subjectName: 'Microcontrollers (BEC403)', maxMarks: 100, obtainedMarks: 74 },
    ],
  },
  {
    profile: {
      fullName: 'Nikhil Bharadwaj',
      usn: '1AM23CS064',
      email: 'nikhil.bharadwaj@amcec.edu.in',
      phone: '9845612340',
      department: 'CSE',
      semester: 5,
      dateOfBirth: '2005-03-18',
      gender: 'Male',
      bloodGroup: 'B+',
      admissionQuota: 'COMEDK',
      academicBatch: '2023–2027',
      guardianName: 'Srinivas Bharadwaj',
      guardianPhone: '9845612300',
      address: '#14, 4th Main, JP Nagar 8th Phase, Bengaluru 560078',
    },
    presentCount: 9,
    marks: [
      { subjectName: 'Software Engineering (BCS501)', maxMarks: 100, obtainedMarks: 78 },
      { subjectName: 'Computer Networks (BCS502)', maxMarks: 100, obtainedMarks: 82 },
      { subjectName: 'Theory of Computation (BCS503)', maxMarks: 100, obtainedMarks: 74 },
    ],
  },
  {
    profile: {
      fullName: 'Kavya Menon',
      usn: '1AM24IS042',
      email: 'kavya.menon@amcec.edu.in',
      phone: '9901723451',
      department: 'ISE',
      semester: 3,
      dateOfBirth: '2006-09-11',
      gender: 'Female',
      bloodGroup: 'O+',
      admissionQuota: 'KCET',
      academicBatch: '2024–2028',
      guardianName: 'Ramesh Menon',
      guardianPhone: '9901723400',
      address: '#67, Kothanur Dinne, Bannerghatta Rd, Bengaluru 560083',
    },
    presentCount: 10,
    marks: [
      { subjectName: 'Mathematics for CS (BIS301)', maxMarks: 100, obtainedMarks: 90 },
      { subjectName: 'Digital Design & Computer Org (BIS302)', maxMarks: 100, obtainedMarks: 93 },
      { subjectName: 'Data Structures (BIS303)', maxMarks: 100, obtainedMarks: 91 },
    ],
  },
  {
    profile: {
      fullName: 'Arjun Verma',
      usn: '1AM22ME035',
      email: 'arjun.verma@amcec.edu.in',
      phone: '9741834562',
      department: 'ME',
      semester: 7,
      dateOfBirth: '2004-07-25',
      gender: 'Male',
      bloodGroup: 'A+',
      admissionQuota: 'Management',
      academicBatch: '2022–2026',
      guardianName: 'Deepak Verma',
      guardianPhone: '9741834500',
      address: '#23, HSR Layout Sector 2, Bengaluru 560102',
    },
    presentCount: 6,
    marks: [
      { subjectName: 'Control Engineering (BME701)', maxMarks: 100, obtainedMarks: 64 },
      { subjectName: 'Finite Element Methods (BME702)', maxMarks: 100, obtainedMarks: 61 },
      { subjectName: 'Mechatronics (BME703)', maxMarks: 100, obtainedMarks: 67 },
    ],
  },
  {
    profile: {
      fullName: 'Tanvi Joshi',
      usn: '1AM23CV015',
      email: 'tanvi.joshi@amcec.edu.in',
      phone: '9612945673',
      department: 'Civil',
      semester: 5,
      dateOfBirth: '2005-01-29',
      gender: 'Female',
      bloodGroup: 'AB+',
      admissionQuota: 'KCET',
      academicBatch: '2023–2027',
      guardianName: 'Madhav Joshi',
      guardianPhone: '9612945600',
      address: '#51, Puttenahalli, JP Nagar 7th Phase, Bengaluru 560078',
    },
    presentCount: 9,
    marks: [
      { subjectName: 'Geotechnical Engineering (BCV501)', maxMarks: 100, obtainedMarks: 85 },
      { subjectName: 'Hydrology & Water Resources (BCV502)', maxMarks: 100, obtainedMarks: 81 },
      { subjectName: 'Structural Analysis (BCV503)', maxMarks: 100, obtainedMarks: 88 },
    ],
  },
  {
    profile: {
      fullName: 'Pranav Bhat',
      usn: '1AM24AI051',
      email: 'pranav.bhat@amcec.edu.in',
      phone: '9880056784',
      department: 'AI & ML',
      semester: 2,
      dateOfBirth: '2006-10-14',
      gender: 'Male',
      bloodGroup: 'O-',
      admissionQuota: 'COMEDK',
      academicBatch: '2024–2028',
      guardianName: 'Subramanya Bhat',
      guardianPhone: '9880056700',
      address: '#9, Anjanapura 11th Block, Bengaluru 560108',
    },
    presentCount: 8,
    marks: [
      { subjectName: 'Applied Physics for CSE (BAI201)', maxMarks: 100, obtainedMarks: 76 },
      { subjectName: 'Principles of Programming in C (BAI202)', maxMarks: 100, obtainedMarks: 81 },
      { subjectName: 'Engineering Mathematics II (BAI203)', maxMarks: 100, obtainedMarks: 79 },
    ],
  },
];

function getRecentSessionDates(count: number): string[] {
  const dates: string[] = [];
  const cursor = new Date();
  while (dates.length < count) {
    const day = cursor.getDay();
    if (day !== 0) {
      // Skip Sundays for realistic academic session dates
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      dates.push(`${y}-${m}-${d}`);
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return dates;
}

export function buildSeedDataset() {
  const sessionDates = getRecentSessionDates(10);
  const nowMs = Date.now();

  const students: ReturnType<Student['toPlainObject']>[] = [];
  const attendance: SerializedAttendanceRecord[] = [];
  const grades: SerializedSubjectMark[] = [];

  SEED_BLUEPRINTS.forEach((blueprint, idx) => {
    // Stagger createdAt slightly so ordering by "Recently Added" is deterministic
    const timestamp = new Date(nowMs - (SEED_BLUEPRINTS.length - idx) * 60_000).toISOString();
    const student = new Student({
      ...blueprint.profile,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    students.push(student.toPlainObject());

    sessionDates.forEach((date, sessionIdx) => {
      const status = sessionIdx < blueprint.presentCount ? 'present' : 'absent';
      const rec = new AttendanceRecord({
        studentId: student.id,
        date,
        status,
        updatedAt: timestamp,
      });
      attendance.push(rec.toPlainObject());
    });

    blueprint.marks.forEach((m) => {
      const mark = new SubjectMark({
        studentId: student.id,
        subjectName: m.subjectName,
        maxMarks: m.maxMarks,
        obtainedMarks: m.obtainedMarks,
        updatedAt: timestamp,
      });
      grades.push(mark.toPlainObject());
    });
  });

  return { students, attendance, grades };
}

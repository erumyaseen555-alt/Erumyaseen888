export type CategoryId =
  | 'students'
  | 'school-council'
  | 'teacher-data'
  | 'important-documents'
  | 'building-infrastructure';

export type SubfolderKind = 'image' | 'document';

export interface SubfolderDefinition {
  id: string;
  label: string;
  shortLabel: string;
  kind: SubfolderKind;
  description: string;
  diskPath: string;
  uploadEndpoint: string;
  acceptAttr: string;
  allowedExtensions: string[];
  acceptedFormatsLabel: string;
  primaryFieldLabel: string;
  primaryFieldPlaceholder: string;
  referenceFieldLabel: string;
  referenceFieldPlaceholder: string;
}

export interface CategoryDefinition {
  id: CategoryId;
  label: string;
  description: string;
  diskRoot: string;
  subfolders: SubfolderDefinition[];
}

export interface ArchiveItem {
  id: string;
  category: CategoryId;
  subfolder: string;
  title: string;
  personName: string;
  referenceNumber: string;
  recordDate: string;
  notes: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  mediaKind: 'image' | 'document';
  fileUrl: string;
  storagePath: string;
  uploadedAt: string;
  isSample?: boolean;
}

export interface FolderStats {
  categoryCounts: Record<CategoryId, number>;
  subfolderCounts: Record<string, number>;
  totalFiles: number;
  totalBytes: number;
  imageCount: number;
  documentCount: number;
}

export const ARCHIVE_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'students',
    label: 'Students',
    description: 'Student portraits, NADRA B-Forms, birth certificates, and admission files.',
    diskRoot: 'storage/school-archive/students/',
    subfolders: [
      {
        id: 'photos',
        label: 'Student Photos',
        shortLabel: 'Photos',
        kind: 'image',
        description: 'Passport-size student ID portraits and class group photographs.',
        diskPath: 'storage/school-archive/students/photos/',
        uploadEndpoint: '/api/upload/students/photos',
        acceptAttr: '.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'JPG, PNG, WEBP',
        primaryFieldLabel: 'Student Name',
        primaryFieldPlaceholder: 'e.g., Ayesha Fatima',
        referenceFieldLabel: 'Class & Roll No.',
        referenceFieldPlaceholder: 'e.g., Grade 5 · Roll 14',
      },
      {
        id: 'b-forms',
        label: 'B-Forms & Birth Certificates',
        shortLabel: 'B-Forms',
        kind: 'document',
        description: 'Scanned NADRA Child Registration Certificates (B-Form) and birth records.',
        diskPath: 'storage/school-archive/students/b-forms/',
        uploadEndpoint: '/api/upload/students/b-forms',
        acceptAttr: '.pdf,.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'PDF, JPG, PNG',
        primaryFieldLabel: 'Student Name',
        primaryFieldPlaceholder: 'e.g., Hamza Ali Khan',
        referenceFieldLabel: 'B-Form Number',
        referenceFieldPlaceholder: 'e.g., 35202-4819203-1',
      },
      {
        id: 'admission-records',
        label: 'Admission & Academic Files',
        shortLabel: 'Admissions',
        kind: 'document',
        description: 'Admission forms, school leaving certificates, and parent declarations.',
        diskPath: 'storage/school-archive/students/admission-records/',
        uploadEndpoint: '/api/upload/students/admission-records',
        acceptAttr: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
        allowedExtensions: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
        acceptedFormatsLabel: 'PDF, DOCX, JPG, PNG',
        primaryFieldLabel: 'Student Name',
        primaryFieldPlaceholder: 'e.g., Zainab Tariq',
        referenceFieldLabel: 'Admission Reg. No.',
        referenceFieldPlaceholder: 'e.g., ADM-2026-084',
      },
      {
        id: 'assessment-registers',
        label: 'Assessment Register Pics',
        shortLabel: 'Assessment Pics',
        kind: 'image',
        description: 'Photographed pages of monthly test registers, term marksheets, and SLO assessment sheets.',
        diskPath: 'storage/school-archive/students/assessment-registers/',
        uploadEndpoint: '/api/upload/students/assessment-registers',
        acceptAttr: '.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'JPG, PNG, WEBP',
        primaryFieldLabel: 'Class / Term Name',
        primaryFieldPlaceholder: 'e.g., Grade 5 · Term 1 Assessment',
        referenceFieldLabel: 'Register / Exam Code',
        referenceFieldPlaceholder: 'e.g., ASSM-2026-G5-T1',
      },
    ],
  },
  {
    id: 'school-council',
    label: 'School Council',
    description: 'Council member photographs, verified CNIC scans, and meeting resolutions.',
    diskRoot: 'storage/school-archive/school-council/',
    subfolders: [
      {
        id: 'photos',
        label: 'Council & Meeting Photos',
        shortLabel: 'Council Pics',
        kind: 'image',
        description: 'Group photos, committee sessions, and council inspection visits.',
        diskPath: 'storage/school-archive/school-council/photos/',
        uploadEndpoint: '/api/upload/school-council/photos',
        acceptAttr: '.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'JPG, PNG, WEBP',
        primaryFieldLabel: 'Member / Session Name',
        primaryFieldPlaceholder: 'e.g., Q4 Budget Review Committee',
        referenceFieldLabel: 'Council Role / Session',
        referenceFieldPlaceholder: 'e.g., Chairman & Parent Reps',
      },
      {
        id: 'cnics',
        label: 'Member CNIC Copies',
        shortLabel: 'CNICs',
        kind: 'document',
        description: 'Front and back CNIC scans of School Council chairperson and members.',
        diskPath: 'storage/school-archive/school-council/cnics/',
        uploadEndpoint: '/api/upload/school-council/cnics',
        acceptAttr: '.pdf,.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'PDF, JPG, PNG',
        primaryFieldLabel: 'Council Member Name',
        primaryFieldPlaceholder: 'e.g., Haji Muhammad Akram',
        referenceFieldLabel: 'CNIC Number',
        referenceFieldPlaceholder: 'e.g., 35201-7392814-5',
      },
      {
        id: 'resolutions',
        label: 'Council Resolutions & Minutes',
        shortLabel: 'Resolutions',
        kind: 'document',
        description: 'Signed meeting registers, NSB approval minutes, and council resolutions.',
        diskPath: 'storage/school-archive/school-council/resolutions/',
        uploadEndpoint: '/api/upload/school-council/resolutions',
        acceptAttr: '.pdf,.doc,.docx,.xlsx,.jpg,.jpeg,.png',
        allowedExtensions: ['.pdf', '.doc', '.docx', '.xlsx', '.jpg', '.jpeg', '.png'],
        acceptedFormatsLabel: 'PDF, DOCX, XLSX, JPG',
        primaryFieldLabel: 'Resolution Title',
        primaryFieldPlaceholder: 'e.g., Boundary Wall Repair Approval',
        referenceFieldLabel: 'Resolution No.',
        referenceFieldPlaceholder: 'e.g., SC-RES-2026-09',
      },
    ],
  },
  {
    id: 'teacher-data',
    label: 'Teacher Data',
    description: 'Dedicated staff photo folder, teacher CNICs, CVs, and service credentials.',
    diskRoot: 'storage/school-archive/teacher-data/',
    subfolders: [
      {
        id: 'photos',
        label: 'Teacher Portraits',
        shortLabel: 'Teacher Pics',
        kind: 'image',
        description: 'Dedicated photo folder for faculty ID cards and staff directory portraits.',
        diskPath: 'storage/school-archive/teacher-data/photos/',
        uploadEndpoint: '/api/upload/teacher-data/photos',
        acceptAttr: '.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'JPG, PNG, WEBP',
        primaryFieldLabel: 'Teacher Name',
        primaryFieldPlaceholder: 'e.g., Sadia Noreen',
        referenceFieldLabel: 'Designation / Subject',
        referenceFieldPlaceholder: 'e.g., Senior Science Teacher (EST)',
      },
      {
        id: 'cnics',
        label: 'Teacher CNIC Records',
        shortLabel: 'CNICs',
        kind: 'document',
        description: 'Verified CNIC copies for teaching and non-teaching staff members.',
        diskPath: 'storage/school-archive/teacher-data/cnics/',
        uploadEndpoint: '/api/upload/teacher-data/cnics',
        acceptAttr: '.pdf,.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'PDF, JPG, PNG',
        primaryFieldLabel: 'Teacher Name',
        primaryFieldPlaceholder: 'e.g., Muhammad Imran',
        referenceFieldLabel: 'CNIC / Personnel ID',
        referenceFieldPlaceholder: 'e.g., 35202-1194827-3',
      },
      {
        id: 'credentials',
        label: 'Degrees, CVs & Orders',
        shortLabel: 'Credentials',
        kind: 'document',
        description: 'Appointment letters, academic degrees, training certificates, and CVs.',
        diskPath: 'storage/school-archive/teacher-data/credentials/',
        uploadEndpoint: '/api/upload/teacher-data/credentials',
        acceptAttr: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
        allowedExtensions: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
        acceptedFormatsLabel: 'PDF, DOCX, JPG, PNG',
        primaryFieldLabel: 'Teacher Name',
        primaryFieldPlaceholder: 'e.g., Sadia Noreen',
        referenceFieldLabel: 'Document / Order No.',
        referenceFieldPlaceholder: 'e.g., DEO-EST-2024-412',
      },
    ],
  },
  {
    id: 'important-documents',
    label: 'Important Documents',
    description: 'Electricity bills (Bijli bills), department notices, cashbooks, and audits.',
    diskRoot: 'storage/school-archive/important-documents/',
    subfolders: [
      {
        id: 'electricity-bills',
        label: 'Electricity Bills (Bijli)',
        shortLabel: 'Bijli Bills',
        kind: 'document',
        description: 'Monthly WAPDA / DISCO electricity bills and paid utility bank receipts.',
        diskPath: 'storage/school-archive/important-documents/electricity-bills/',
        uploadEndpoint: '/api/upload/important-documents/electricity-bills',
        acceptAttr: '.pdf,.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'PDF, JPG, PNG',
        primaryFieldLabel: 'Billing Month / Title',
        primaryFieldPlaceholder: 'e.g., November 2026 Electricity Bill',
        referenceFieldLabel: 'Meter / Consumer Ref No.',
        referenceFieldPlaceholder: 'e.g., REF-14-11234-0982100',
      },
      {
        id: 'official-notices',
        label: 'Official Circulars & Letters',
        shortLabel: 'Notices',
        kind: 'document',
        description: 'Education department circulars, affiliation letters, and official notices.',
        diskPath: 'storage/school-archive/important-documents/official-notices/',
        uploadEndpoint: '/api/upload/important-documents/official-notices',
        acceptAttr: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
        allowedExtensions: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
        acceptedFormatsLabel: 'PDF, DOCX, JPG, PNG',
        primaryFieldLabel: 'Issuing Authority / Subject',
        primaryFieldPlaceholder: 'e.g., District Education Office Circular',
        referenceFieldLabel: 'Dispatch / Letter No.',
        referenceFieldPlaceholder: 'e.g., DEO-CIR-2026-118',
      },
      {
        id: 'financial-records',
        label: 'Cashbooks & Audit Ledgers',
        shortLabel: 'Ledgers',
        kind: 'document',
        description: 'Annual school fund statements, bank reconciliation, and audit reports.',
        diskPath: 'storage/school-archive/important-documents/financial-records/',
        uploadEndpoint: '/api/upload/important-documents/financial-records',
        acceptAttr: '.pdf,.xls,.xlsx,.csv,.jpg,.jpeg,.png',
        allowedExtensions: ['.pdf', '.xls', '.xlsx', '.csv', '.jpg', '.jpeg', '.png'],
        acceptedFormatsLabel: 'PDF, XLSX, CSV, JPG',
        primaryFieldLabel: 'Financial Record Title',
        primaryFieldPlaceholder: 'e.g., FY 2025-26 NSB Cashbook',
        referenceFieldLabel: 'Account / Voucher No.',
        referenceFieldPlaceholder: 'e.g., NSB-VCH-2026-044',
      },
    ],
  },
  {
    id: 'building-infrastructure',
    label: 'Building / Infrastructure',
    description: 'Campus exterior photography, classroom views, site maps, and repair records.',
    diskRoot: 'storage/school-archive/building-infrastructure/',
    subfolders: [
      {
        id: 'exterior-photos',
        label: 'Building & Campus Photos',
        shortLabel: 'Exterior Pics',
        kind: 'image',
        description: 'Main gate, school facade, courtyard, boundary wall, and solar/water facilities.',
        diskPath: 'storage/school-archive/building-infrastructure/exterior-photos/',
        uploadEndpoint: '/api/upload/building-infrastructure/exterior-photos',
        acceptAttr: '.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'JPG, PNG, WEBP',
        primaryFieldLabel: 'Area / Wing Name',
        primaryFieldPlaceholder: 'e.g., Main Academic Block & Courtyard',
        referenceFieldLabel: 'Block / Asset Code',
        referenceFieldPlaceholder: 'e.g., BLDG-BLK-A',
      },
      {
        id: 'classroom-photos',
        label: 'Classrooms & Labs Photos',
        shortLabel: 'Classrooms',
        kind: 'image',
        description: 'Classroom interiors, furniture condition, science lab, and library photos.',
        diskPath: 'storage/school-archive/building-infrastructure/classroom-photos/',
        uploadEndpoint: '/api/upload/building-infrastructure/classroom-photos',
        acceptAttr: '.jpg,.jpeg,.png,.webp',
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        acceptedFormatsLabel: 'JPG, PNG, WEBP',
        primaryFieldLabel: 'Room / Facility Name',
        primaryFieldPlaceholder: 'e.g., Grade 4 Classroom — East Wing',
        referenceFieldLabel: 'Room Code',
        referenceFieldPlaceholder: 'e.g., RM-104',
      },
      {
        id: 'blueprints-reports',
        label: 'Site Maps & Repair Reports',
        shortLabel: 'Maps & Reports',
        kind: 'document',
        description: 'Building blueprints, safety certificates, and maintenance contractor invoices.',
        diskPath: 'storage/school-archive/building-infrastructure/blueprints-reports/',
        uploadEndpoint: '/api/upload/building-infrastructure/blueprints-reports',
        acceptAttr: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
        allowedExtensions: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
        acceptedFormatsLabel: 'PDF, DOCX, JPG, PNG',
        primaryFieldLabel: 'Report / Blueprint Title',
        primaryFieldPlaceholder: 'e.g., Annual Structural Safety Inspection',
        referenceFieldLabel: 'Certificate / Map No.',
        referenceFieldPlaceholder: 'e.g., INFRA-2026-07',
      },
    ],
  },
];

export function findCategory(categoryId: string): CategoryDefinition | undefined {
  return ARCHIVE_CATEGORIES.find((cat) => cat.id === categoryId);
}

export function findSubfolder(
  categoryId: string,
  subfolderId: string
): SubfolderDefinition | undefined {
  const cat = findCategory(categoryId);
  return cat?.subfolders.find((sub) => sub.id === subfolderId);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

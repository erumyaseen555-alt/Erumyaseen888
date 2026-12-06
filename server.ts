import 'dotenv/config';
import { GoogleGenAI, Type } from '@google/genai';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  ARCHIVE_CATEGORIES,
  ArchiveItem,
  CategoryId,
  FolderStats,
  findCategory,
  findSubfolder,
} from './src/shared/folderSchema.js';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const PORT = 3000;
const STORAGE_ROOT = path.resolve(process.cwd(), 'storage', 'school-archive');
const METADATA_FILE = path.resolve(process.cwd(), 'storage', 'metadata.json');

function ensureDirectoryTree(): void {
  fs.mkdirSync(path.dirname(METADATA_FILE), { recursive: true });
  for (const cat of ARCHIVE_CATEGORIES) {
    for (const sub of cat.subfolders) {
      fs.mkdirSync(path.join(STORAGE_ROOT, cat.id, sub.id), { recursive: true });
    }
  }
}

function createSampleSvgDocument(
  title: string,
  subtitle: string,
  fields: Array<[string, string]>,
  accentColor: string
): string {
  const rows = fields
    .map(
      ([label, val], idx) => `
      <g transform="translate(48, ${180 + idx * 54})">
        <text x="0" y="0" font-family="sans-serif" font-size="11" font-weight="600" fill="#64748B" letter-spacing="0.06em">${label.toUpperCase()}</text>
        <text x="0" y="22" font-family="monospace" font-size="15" font-weight="600" fill="#0F172A">${val}</text>
        <line x1="0" y1="34" x2="520" y2="34" stroke="#E2E8F0" stroke-width="1"/>
      </g>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="616" height="540" viewBox="0 0 616 540">
  <rect width="616" height="540" fill="#FFFFFF"/>
  <rect x="20" y="20" width="576" height="500" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <rect x="20" y="20" width="576" height="96" rx="8" fill="${accentColor}"/>
  <rect x="20" y="90" width="576" height="26" fill="${accentColor}"/>
  <text x="48" y="62" font-family="sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">${title}</text>
  <text x="48" y="88" font-family="sans-serif" font-size="12" fill="#E2E8F0">${subtitle}</text>
  ${rows}
  <text x="48" y="492" font-family="monospace" font-size="11" fill="#64748B">JS SCHOOL ARCHIVE · VERIFIED RECORD COPY</text>
</svg>`;
}

function seedStarterData(): ArchiveItem[] {
  const sampleRecords: ArchiveItem[] = [];

  const writeStarterDoc = (
    category: CategoryId,
    subfolder: string,
    fileName: string,
    svgContent: string
  ): { fileUrl: string; storagePath: string; fileSize: number } => {
    const targetDir = path.join(STORAGE_ROOT, category, subfolder);
    fs.mkdirSync(targetDir, { recursive: true });
    const fullPath = path.join(targetDir, fileName);
    if (!fs.existsSync(fullPath)) {
      fs.writeFileSync(fullPath, svgContent, 'utf-8');
    }
    const stat = fs.statSync(fullPath);
    return {
      fileUrl: `/api/storage-file/${category}/${subfolder}/${encodeURIComponent(fileName)}`,
      storagePath: `storage/school-archive/${category}/${subfolder}/${fileName}`,
      fileSize: stat.size,
    };
  };

  // 1. Students — Photo + B-Form
  sampleRecords.push({
    id: 'stu-photo-001',
    category: 'students',
    subfolder: 'photos',
    title: 'Student ID Portrait — Ayesha Fatima',
    personName: 'Ayesha Fatima',
    referenceNumber: 'Grade 5 · Roll 14',
    recordDate: '2026-09-12',
    notes: 'Annual student identity card photograph.',
    fileName: 'ayesha_fatima_portrait.jpg',
    mimeType: 'image/jpeg',
    fileSize: 284512,
    mediaKind: 'image',
    fileUrl: '/src/assets/images/student_portrait_sample_1796544602262.jpg',
    storagePath: 'storage/school-archive/students/photos/ayesha_fatima_portrait.jpg',
    uploadedAt: '2026-11-18T09:15:00.000Z',
    isSample: true,
  });

  const bFormFile = writeStarterDoc(
    'students',
    'b-forms',
    'bform_ayesha_fatima_35202.svg',
    createSampleSvgDocument(
      'NADRA Child Registration (B-Form)',
      'Students / B-Forms & Birth Certificates Archive Copy',
      [
        ['Student Full Name', 'Ayesha Fatima'],
        ['Father / Guardian Name', 'Muhammad Tariq Mahmood'],
        ['B-Form Registration No.', '35202-4819203-1'],
        ['Date of Birth & Class', '2016-04-19 · Grade 5'],
        ['Archive Verification', 'Verified at Admission Desk'],
      ],
      '#0F4C81'
    )
  );
  sampleRecords.push({
    id: 'stu-bform-001',
    category: 'students',
    subfolder: 'b-forms',
    title: 'NADRA B-Form — Ayesha Fatima',
    personName: 'Ayesha Fatima',
    referenceNumber: '35202-4819203-1',
    recordDate: '2026-09-12',
    notes: 'Verified NADRA B-Form copy submitted during Grade 5 registration.',
    fileName: 'bform_ayesha_fatima_35202.svg',
    mimeType: 'image/svg+xml',
    fileSize: bFormFile.fileSize,
    mediaKind: 'image',
    fileUrl: bFormFile.fileUrl,
    storagePath: bFormFile.storagePath,
    uploadedAt: '2026-11-18T09:22:00.000Z',
    isSample: true,
  });

  const assessmentFile = writeStarterDoc(
    'students',
    'assessment-registers',
    'assessment_register_grade5_term1.svg',
    createSampleSvgDocument(
      'Monthly Assessment Register Sheet',
      'Students / Assessment Register Pics Archive',
      [
        ['Class & Term', 'Grade 5 · November Term Test'],
        ['Register / Exam Code', 'ASSM-2026-G5-T1'],
        ['Class Teacher', 'Sadia Noreen'],
        ['Attendance & Graded', '34 / 35 Students Recorded'],
        ['Register Verification', 'Headteacher Signed & Stamped'],
      ],
      '#0F4C81'
    )
  );
  sampleRecords.push({
    id: 'stu-assess-001',
    category: 'students',
    subfolder: 'assessment-registers',
    title: 'Grade 5 Term 1 Assessment Register Page',
    personName: 'Grade 5 · November Term Test',
    referenceNumber: 'ASSM-2026-G5-T1',
    recordDate: '2026-11-28',
    notes: 'Photographed register page showing Term 1 marks and headteacher verification stamp.',
    fileName: 'assessment_register_grade5_term1.svg',
    mimeType: 'image/svg+xml',
    fileSize: assessmentFile.fileSize,
    mediaKind: 'image',
    fileUrl: assessmentFile.fileUrl,
    storagePath: assessmentFile.storagePath,
    uploadedAt: '2026-11-28T13:15:00.000Z',
    isSample: true,
  });

  // 2. School Council — Meeting Photo + Member CNIC
  sampleRecords.push({
    id: 'sc-photo-001',
    category: 'school-council',
    subfolder: 'photos',
    title: 'School Council Q4 Review Session',
    personName: 'School Management Council Committee',
    referenceNumber: 'Session SC-2026-04',
    recordDate: '2026-11-10',
    notes: 'Quarterly school budget, staffing, and maintenance planning meeting.',
    fileName: 'council_q4_meeting_2026.jpg',
    mimeType: 'image/jpeg',
    fileSize: 412890,
    mediaKind: 'image',
    fileUrl: '/src/assets/images/school_council_meeting_1796544603333.jpg',
    storagePath: 'storage/school-archive/school-council/photos/council_q4_meeting_2026.jpg',
    uploadedAt: '2026-11-10T11:30:00.000Z',
    isSample: true,
  });

  const councilCnicFile = writeStarterDoc(
    'school-council',
    'cnics',
    'cnic_haji_akram_chairman.svg',
    createSampleSvgDocument(
      'School Council Member CNIC Copy',
      'School Council / Member CNICs Archive Record',
      [
        ['Member Name', 'Haji Muhammad Akram'],
        ['Council Role', 'Chairperson (Parent Representative)'],
        ['CNIC Number', '35201-7392814-5'],
        ['Term Validity', '2025 – 2027 Academic Term'],
        ['Signatory Status', 'Authorized Co-Signatory'],
      ],
      '#1E3A5F'
    )
  );
  sampleRecords.push({
    id: 'sc-cnic-001',
    category: 'school-council',
    subfolder: 'cnics',
    title: 'Council Chairman CNIC — Haji Muhammad Akram',
    personName: 'Haji Muhammad Akram',
    referenceNumber: '35201-7392814-5',
    recordDate: '2026-10-05',
    notes: 'Verified front/back CNIC record for School Council bank signatory.',
    fileName: 'cnic_haji_akram_chairman.svg',
    mimeType: 'image/svg+xml',
    fileSize: councilCnicFile.fileSize,
    mediaKind: 'image',
    fileUrl: councilCnicFile.fileUrl,
    storagePath: councilCnicFile.storagePath,
    uploadedAt: '2026-10-05T10:00:00.000Z',
    isSample: true,
  });

  // 3. Teacher Data — Portrait + CNIC + Credential
  sampleRecords.push({
    id: 'tch-photo-001',
    category: 'teacher-data',
    subfolder: 'photos',
    title: 'Faculty Portrait — Sadia Noreen',
    personName: 'Sadia Noreen',
    referenceNumber: 'Senior Science Teacher (EST)',
    recordDate: '2026-08-20',
    notes: 'Official faculty directory portrait stored in dedicated Teacher Photos folder.',
    fileName: 'sadia_noreen_portrait.jpg',
    mimeType: 'image/jpeg',
    fileSize: 249120,
    mediaKind: 'image',
    fileUrl: '/src/assets/images/teacher_portrait_sample_1796544602420.jpg',
    storagePath: 'storage/school-archive/teacher-data/photos/sadia_noreen_portrait.jpg',
    uploadedAt: '2026-08-20T08:45:00.000Z',
    isSample: true,
  });

  const teacherCnicFile = writeStarterDoc(
    'teacher-data',
    'cnics',
    'cnic_sadia_noreen_est.svg',
    createSampleSvgDocument(
      'Teacher Identity & CNIC Record',
      'Teacher Data / CNIC Records Archive',
      [
        ['Teacher Full Name', 'Sadia Noreen'],
        ['Designation', 'Elementary School Teacher (Science)'],
        ['CNIC Number', '35202-6648102-8'],
        ['Personnel File No.', 'TCH-2024-019'],
        ['Verification', 'HR Service Book Matched'],
      ],
      '#0F766E'
    )
  );
  sampleRecords.push({
    id: 'tch-cnic-001',
    category: 'teacher-data',
    subfolder: 'cnics',
    title: 'Teacher CNIC — Sadia Noreen',
    personName: 'Sadia Noreen',
    referenceNumber: '35202-6648102-8',
    recordDate: '2026-08-20',
    notes: 'Attested CNIC scan filed with staff service book.',
    fileName: 'cnic_sadia_noreen_est.svg',
    mimeType: 'image/svg+xml',
    fileSize: teacherCnicFile.fileSize,
    mediaKind: 'image',
    fileUrl: teacherCnicFile.fileUrl,
    storagePath: teacherCnicFile.storagePath,
    uploadedAt: '2026-08-20T08:50:00.000Z',
    isSample: true,
  });

  // 4. Important Documents — Electricity Bill (Bijli Bill)
  const billFile = writeStarterDoc(
    'important-documents',
    'electricity-bills',
    'bijli_bill_nov_2026.svg',
    createSampleSvgDocument(
      'Electricity Bill & Payment Receipt',
      'Important Documents / Electricity Bills (Bijli)',
      [
        ['Billing Month', 'November 2026'],
        ['Consumer Reference No.', 'REF-14-11234-0982100'],
        ['Meter Reading & Units', '412 kWh · Commercial / School'],
        ['Total Payable & Status', 'PKR 14,850 · PAID (Bank Stamp)'],
        ['Payment Date', '2026-11-24'],
      ],
      '#B45309'
    )
  );
  sampleRecords.push({
    id: 'doc-bill-001',
    category: 'important-documents',
    subfolder: 'electricity-bills',
    title: 'November 2026 Electricity Bill (Bijli Bill)',
    personName: 'LESCO / School Main Meter',
    referenceNumber: 'REF-14-11234-0982100',
    recordDate: '2026-11-24',
    notes: 'Paid electricity bill with bank stamp for November 2026.',
    fileName: 'bijli_bill_nov_2026.svg',
    mimeType: 'image/svg+xml',
    fileSize: billFile.fileSize,
    mediaKind: 'image',
    fileUrl: billFile.fileUrl,
    storagePath: billFile.storagePath,
    uploadedAt: '2026-11-24T14:10:00.000Z',
    isSample: true,
  });

  // 5. Building / Infrastructure — Exterior + Classroom
  sampleRecords.push({
    id: 'bldg-ext-001',
    category: 'building-infrastructure',
    subfolder: 'exterior-photos',
    title: 'Main School Building & Front Courtyard',
    personName: 'Academic Wing A & Courtyard',
    referenceNumber: 'BLDG-BLK-A',
    recordDate: '2026-10-14',
    notes: 'Full campus exterior photograph showing main entrance and paved courtyard.',
    fileName: 'school_main_building_exterior.jpg',
    mimeType: 'image/jpeg',
    fileSize: 582400,
    mediaKind: 'image',
    fileUrl: '/src/assets/images/school_building_exterior_1796544601009.jpg',
    storagePath: 'storage/school-archive/building-infrastructure/exterior-photos/school_main_building_exterior.jpg',
    uploadedAt: '2026-10-14T10:20:00.000Z',
    isSample: true,
  });

  sampleRecords.push({
    id: 'bldg-cls-001',
    category: 'building-infrastructure',
    subfolder: 'classroom-photos',
    title: 'Grade 4 Classroom — East Wing Interior',
    personName: 'Room 104 Classroom',
    referenceNumber: 'RM-104',
    recordDate: '2026-10-14',
    notes: 'Classroom furniture, lighting, and chalkboard inspection photo.',
    fileName: 'grade4_classroom_interior.jpg',
    mimeType: 'image/jpeg',
    fileSize: 448120,
    mediaKind: 'image',
    fileUrl: '/src/assets/images/school_classroom_interior_1796544601670.jpg',
    storagePath: 'storage/school-archive/building-infrastructure/classroom-photos/grade4_classroom_interior.jpg',
    uploadedAt: '2026-10-14T10:35:00.000Z',
    isSample: true,
  });

  return sampleRecords;
}

function loadMetadata(): ArchiveItem[] {
  const assessmentDirMissing = !fs.existsSync(
    path.join(STORAGE_ROOT, 'students', 'assessment-registers')
  );
  ensureDirectoryTree();
  if (!fs.existsSync(METADATA_FILE)) {
    const initial = seedStarterData();
    fs.writeFileSync(METADATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(METADATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    const items: ArchiveItem[] = Array.isArray(parsed) ? parsed : [];

    // Seed starter assessment register sample once when upgrading an existing archive
    if (assessmentDirMissing && !items.some((i) => i.id === 'stu-assess-001')) {
      const starter = seedStarterData().find((i) => i.id === 'stu-assess-001');
      if (starter) {
        items.unshift(starter);
        fs.writeFileSync(METADATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
      }
    }

    return items;
  } catch {
    return [];
  }
}

function saveMetadata(items: ArchiveItem[]): void {
  ensureDirectoryTree();
  fs.writeFileSync(METADATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

function computeStats(items: ArchiveItem[]): FolderStats {
  const categoryCounts: Record<CategoryId, number> = {
    students: 0,
    'school-council': 0,
    'teacher-data': 0,
    'important-documents': 0,
    'building-infrastructure': 0,
  };
  const subfolderCounts: Record<string, number> = {};
  let totalBytes = 0;
  let imageCount = 0;
  let documentCount = 0;

  for (const item of items) {
    if (item.category in categoryCounts) {
      categoryCounts[item.category] += 1;
    }
    const key = `${item.category}/${item.subfolder}`;
    subfolderCounts[key] = (subfolderCounts[key] || 0) + 1;
    totalBytes += item.fileSize || 0;
    if (item.mediaKind === 'image') {
      imageCount += 1;
    } else {
      documentCount += 1;
    }
  }

  return {
    categoryCounts,
    subfolderCounts,
    totalFiles: items.length,
    totalBytes,
    imageCount,
    documentCount,
  };
}

function sanitizeFileName(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return `${base || 'file'}${ext}`;
}

async function startServer() {
  ensureDirectoryTree();
  loadMetadata();

  const app = express();
  app.use(express.json());

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 15 * 1024 * 1024 },
  });

  // Get full folder structure schema and live counts
  app.get('/api/structure', (_req, res) => {
    const items = loadMetadata();
    const stats = computeStats(items);
    res.json({
      rootDirectory: 'storage/school-archive/',
      categories: ARCHIVE_CATEGORIES,
      stats,
    });
  });

  // List & filter archive records
  app.get('/api/files', (req, res) => {
    const { category, subfolder, type, q } = req.query;
    let items = loadMetadata();

    if (typeof category === 'string' && category !== 'all') {
      items = items.filter((item) => item.category === category);
    }
    if (typeof subfolder === 'string' && subfolder !== 'all') {
      items = items.filter((item) => item.subfolder === subfolder);
    }
    if (type === 'image' || type === 'document') {
      items = items.filter((item) => item.mediaKind === type);
    }
    if (typeof q === 'string' && q.trim().length > 0) {
      const needle = q.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(needle) ||
          item.personName.toLowerCase().includes(needle) ||
          item.referenceNumber.toLowerCase().includes(needle) ||
          item.fileName.toLowerCase().includes(needle) ||
          item.notes.toLowerCase().includes(needle)
      );
    }

    items.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    res.json({ items, total: items.length });
  });

  // AI natural-language search across school archive (English, Roman Urdu, Urdu)
  app.post('/api/ai-search', async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query) {
      res.status(400).json({ error: 'Please enter a search question or phrase.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured. Please check the Settings > Secrets panel.',
      });
      return;
    }

    const items = loadMetadata();
    const compactCatalog = items.map((item) => ({
      id: item.id,
      category: item.category,
      subfolder: item.subfolder,
      title: item.title,
      personName: item.personName,
      referenceNumber: item.referenceNumber,
      recordDate: item.recordDate,
      fileName: item.fileName,
      mediaKind: item.mediaKind,
      notes: item.notes,
    }));

    const folderGuide = ARCHIVE_CATEGORIES.map((c) => ({
      categoryId: c.id,
      label: c.label,
      subfolders: c.subfolders.map((s) => ({
        subfolderId: s.id,
        label: s.label,
        description: s.description,
      })),
    }));

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify({
          userQuery: query,
          folders: folderGuide,
          archiveRecords: compactCatalog,
        }),
        config: {
          systemInstruction:
            'You are the intelligent search assistant for JS School Archive. Users may ask queries in English, Roman Urdu (e.g., "bijli ka bill", "bachon ke b form", "school council cnic", "assessment register pics", "teacher ki pic", "building ki tasveer"), or Urdu. Inspect the provided folders and archiveRecords, select all matching record IDs ranked by relevance, optionally suggest the single best matching categoryId and subfolderId (or empty strings if broad), and write a concise 1-2 sentence plain-text answer summarizing what was found in the same language style as the user query.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence summary answering the user query.',
              },
              matchedIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'IDs of matching archive records ordered by relevance.',
              },
              suggestedCategoryId: {
                type: Type.STRING,
                description: 'Matching categoryId if applicable, otherwise empty string.',
              },
              suggestedSubfolderId: {
                type: Type.STRING,
                description: 'Matching subfolderId if applicable, otherwise empty string.',
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        answer?: string;
        matchedIds?: string[];
        suggestedCategoryId?: string;
        suggestedSubfolderId?: string;
      };

      const itemById = new Map(items.map((it) => [it.id, it]));
      const matchedItems: ArchiveItem[] = [];
      const seen = new Set<string>();
      for (const id of parsed.matchedIds ?? []) {
        const found = itemById.get(id);
        if (found && !seen.has(id)) {
          seen.add(id);
          matchedItems.push(found);
        }
      }

      let suggestedFolder: { categoryId: CategoryId; subfolderId: string | 'all'; label: string } | null =
        null;
      if (parsed.suggestedCategoryId) {
        const cat = findCategory(parsed.suggestedCategoryId);
        if (cat) {
          const sub = parsed.suggestedSubfolderId
            ? findSubfolder(cat.id, parsed.suggestedSubfolderId)
            : undefined;
          suggestedFolder = {
            categoryId: cat.id,
            subfolderId: sub ? sub.id : 'all',
            label: sub ? `${cat.label} / ${sub.label}` : cat.label,
          };
        }
      }

      res.json({
        answer: parsed.answer || `Found ${matchedItems.length} matching records.`,
        items: matchedItems,
        suggestedFolder,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI Search request failed.';
      res.status(502).json({ error: message });
    }
  });

  // Dedicated upload endpoint per category and subfolder
  app.post('/api/upload/:category/:subfolder', upload.single('file'), (req, res) => {
    const categoryId = String(req.params.category);
    const subfolderId = String(req.params.subfolder);

    const catDef = findCategory(categoryId);
    const subDef = findSubfolder(categoryId, subfolderId);

    if (!catDef || !subDef) {
      res.status(400).json({
        error: `Invalid folder path: /${categoryId}/${subfolderId}`,
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'Please select a file to upload.' });
      return;
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!subDef.allowedExtensions.includes(ext)) {
      res.status(400).json({
        error: `Unsupported file type (${ext || 'unknown'}) for ${subDef.label}. Allowed: ${subDef.acceptedFormatsLabel}`,
      });
      return;
    }

    const cleanName = sanitizeFileName(req.file.originalname);
    const storedFileName = `${Date.now()}_${cleanName}`;
    const targetDir = path.join(STORAGE_ROOT, catDef.id, subDef.id);
    fs.mkdirSync(targetDir, { recursive: true });
    const absoluteTarget = path.join(targetDir, storedFileName);
    fs.writeFileSync(absoluteTarget, req.file.buffer);

    const isImage = req.file.mimetype.startsWith('image/') || ['.jpg', '.jpeg', '.png', '.webp', '.svg'].includes(ext);

    const titleInput = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const personName = typeof req.body.personName === 'string' ? req.body.personName.trim() : '';
    const referenceNumber = typeof req.body.referenceNumber === 'string' ? req.body.referenceNumber.trim() : '';
    const recordDate =
      typeof req.body.recordDate === 'string' && req.body.recordDate.trim()
        ? req.body.recordDate.trim()
        : new Date().toISOString().slice(0, 10);
    const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';

    const newItem: ArchiveItem = {
      id: `${catDef.id}-${Date.now()}`,
      category: catDef.id,
      subfolder: subDef.id,
      title: titleInput || personName || cleanName,
      personName: personName || titleInput || 'School Record',
      referenceNumber: referenceNumber || 'N/A',
      recordDate,
      notes,
      fileName: storedFileName,
      mimeType: req.file.mimetype || 'application/octet-stream',
      fileSize: req.file.size,
      mediaKind: isImage ? 'image' : 'document',
      fileUrl: `/api/storage-file/${catDef.id}/${subDef.id}/${encodeURIComponent(storedFileName)}`,
      storagePath: `storage/school-archive/${catDef.id}/${subDef.id}/${storedFileName}`,
      uploadedAt: new Date().toISOString(),
    };

    const items = loadMetadata();
    items.unshift(newItem);
    saveMetadata(items);

    res.status(201).json({
      item: newItem,
      uploadEndpoint: subDef.uploadEndpoint,
      storagePath: newItem.storagePath,
    });
  });

  // Update metadata for an existing record
  app.patch('/api/files/:id', (req, res) => {
    const id = String(req.params.id);
    const items = loadMetadata();
    const index = items.findIndex((item) => item.id === id);

    if (index === -1) {
      res.status(404).json({ error: 'Record not found.' });
      return;
    }

    const current = items[index];
    const updated: ArchiveItem = {
      ...current,
      title: typeof req.body.title === 'string' && req.body.title.trim() ? req.body.title.trim() : current.title,
      personName: typeof req.body.personName === 'string' ? req.body.personName.trim() : current.personName,
      referenceNumber:
        typeof req.body.referenceNumber === 'string' ? req.body.referenceNumber.trim() : current.referenceNumber,
      recordDate: typeof req.body.recordDate === 'string' ? req.body.recordDate.trim() : current.recordDate,
      notes: typeof req.body.notes === 'string' ? req.body.notes.trim() : current.notes,
    };

    items[index] = updated;
    saveMetadata(items);
    res.json({ item: updated });
  });

  // Delete a record and remove physical file from storage
  app.delete('/api/files/:id', (req, res) => {
    const id = String(req.params.id);
    const items = loadMetadata();
    const target = items.find((item) => item.id === id);

    if (!target) {
      res.status(404).json({ error: 'Record not found.' });
      return;
    }

    if (target.fileUrl.startsWith('/api/storage-file/')) {
      const safeFile = path.basename(target.fileName);
      const diskFile = path.resolve(STORAGE_ROOT, target.category, target.subfolder, safeFile);
      if (diskFile.startsWith(STORAGE_ROOT) && fs.existsSync(diskFile)) {
        fs.unlinkSync(diskFile);
      }
    }

    const nextItems = items.filter((item) => item.id !== id);
    saveMetadata(nextItems);
    res.json({ deletedId: id });
  });

  // Serve files safely from organized disk folders
  app.get('/api/storage-file/:category/:subfolder/:filename', (req, res) => {
    const categoryId = String(req.params.category);
    const subfolderId = String(req.params.subfolder);
    const safeFilename = path.basename(String(req.params.filename));

    if (!findSubfolder(categoryId, subfolderId)) {
      res.status(404).send('Folder not found');
      return;
    }

    const resolvedFile = path.resolve(STORAGE_ROOT, categoryId, subfolderId, safeFilename);
    if (!resolvedFile.startsWith(STORAGE_ROOT) || !fs.existsSync(resolvedFile)) {
      res.status(404).send('File not found');
      return;
    }

    if (req.query.download === '1') {
      res.download(resolvedFile, safeFilename);
      return;
    }

    res.sendFile(resolvedFile);
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JS School Archive server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

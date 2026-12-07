export type UserRole = 'MANAGING_LAWYER' | 'LEGAL_EXPERT' | 'SECRETARY';

export interface OfficeUser {
  id: string;
  fullName: string;
  role: UserRole;
  roleLabel: string;
  licenseNumber?: string;
  email: string;
  avatarPath: string;
}

export type ClientType = 'NATURAL' | 'LEGAL';

export interface ClientCommunication {
  id: string;
  dateShamsi: string;
  channel: 'حضوری' | 'تلفنی' | 'پیام‌رسان امن' | 'ابلاغیه رسمی';
  summary: string;
}

export interface Client {
  id: string;
  fullName: string;
  nationalId: string;
  clientType: ClientType;
  phone: string;
  email?: string;
  address: string;
  notes: string;
  registeredShamsi: string;
  communications: ClientCommunication[];
}

export type CaseDomain = 'CIVIL' | 'REAL_ESTATE' | 'COMMERCIAL' | 'CRIMINAL';
export type CaseStatus = 'IN_PROGRESS' | 'CLOSED' | 'ACTION_REQUIRED';

export interface LegalCase {
  id: string;
  caseNumber: string;
  title: string;
  domain: CaseDomain;
  status: CaseStatus;
  courtBranch: string;
  opposingParty: string;
  claimAmountRial?: number;
  summary: string;
  filedShamsi: string;
  nextHearingShamsi?: string;
  clientId: string;
  assigneeName: string;
}

export type DocumentCategory =
  | 'DEFENSE_BRIEF'
  | 'PETITION'
  | 'CONTRACT'
  | 'COURT_RULING'
  | 'JUDICIAL_NOTICE';

export interface OcrExtraction {
  extractedText: string;
  confidencePercent: number;
  extractedParties: string[];
  extractedDates: string[];
  extractedAmounts: string[];
  keyReferences: string[];
}

export interface CaseDocument {
  id: string;
  caseId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSizeKb: number;
  uploadedShamsi: string;
  ocrStatus: 'COMPLETED' | 'PENDING';
  ocr: OcrExtraction;
}

export interface MissionStep {
  id: string;
  label: string;
  status: 'COMPLETED' | 'AWAITING_APPROVAL' | 'PENDING';
  detail: string;
}

export type ApprovalStatus = 'PENDING_LAWYER_APPROVAL' | 'APPROVED' | 'REJECTED';
export type ApprovalRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ApprovalRequest {
  id: string;
  missionId: string;
  caseId: string;
  caseNumber: string;
  caseTitle: string;
  actionTitle: string;
  missionType: 'SANA_FILING' | 'CLIENT_DISPATCH' | 'CONTRACT_FINALIZE' | 'REGISTRY_INQUIRY';
  targetGateway: string;
  requestedBy: string;
  impactSummary: string;
  editableDraft: string;
  legalCitations: string[];
  steps: MissionStep[];
  riskLevel: ApprovalRiskLevel;
  status: ApprovalStatus;
  submittedShamsi: string;
  decidedShamsi?: string;
  reviewerName?: string;
  decisionNote?: string;
}

export interface LegalKnowledgeArticle {
  id: string;
  sourceCode: string;
  articleNumber: string;
  title: string;
  domain: CaseDomain;
  content: string;
  keywords: string[];
  approvedYear: string;
}

export type CalendarEventType = 'HEARING' | 'DEADLINE' | 'CLIENT_MEETING' | 'FILING';

export interface CalendarEvent {
  id: string;
  caseId?: string;
  caseNumber?: string;
  title: string;
  eventType: CalendarEventType;
  shamsiDate: string;
  timeLabel: string;
  location: string;
  priority: 'فوری' | 'بالا' | 'عادی';
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole;
  actorRoleLabel: string;
  actionCode: string;
  targetEntity: string;
  targetId: string;
  summary: string;
  timestampShamsi: string;
}

export interface RecentActivityItem {
  id: string;
  title: string;
  timeAgo: string;
  type: 'DOCUMENT' | 'CLIENT' | 'MISSION' | 'ASSIGNMENT' | 'APPROVAL';
  relatedRoute: string;
}

export interface ChatMessage {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  content: string;
  timestampShamsi: string;
  citations?: string[];
  linkedApprovalId?: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  endpoint: string;
  enabled: boolean;
  requiresLawyerApproval: boolean;
  lastSyncShamsi: string;
}

export interface OfficeGovernancePolicy {
  requireApprovalForSana: boolean;
  requireApprovalForClientNotice: boolean;
  requireApprovalForContracts: boolean;
  autoRunPersianOcr: boolean;
  archiveRetentionYears: number;
}

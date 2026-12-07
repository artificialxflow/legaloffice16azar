import {
  ApprovalRiskLevel,
  ApprovalStatus,
  CalendarEventType,
  CaseDomain,
  CaseStatus,
  DocumentCategory,
} from '@/src/types/legal';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function formatRialToToman(amountRial?: number): string {
  if (!amountRial || amountRial <= 0) return 'غیرمالی / توافقی';
  const toman = Math.round(amountRial / 10);
  const formatted = toman.toLocaleString('en-US');
  return `${toPersianDigits(formatted)} تومان`;
}

export function getNowShamsiTimestamp(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return toPersianDigits(`1403/09/16 - ${hh}:${mm}`);
}

export const CASE_DOMAIN_LABELS: Record<CaseDomain, string> = {
  CIVIL: 'حقوقی و قراردادها',
  REAL_ESTATE: 'ملکی و ثبتی',
  COMMERCIAL: 'تجاری و شرکت‌ها',
  CRIMINAL: 'کیفری و جزایی',
};

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  IN_PROGRESS: 'در حال رسیدگی',
  CLOSED: 'مختومه',
  ACTION_REQUIRED: 'در انتظار اقدام',
};

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  DEFENSE_BRIEF: 'لایحه دفاعیه',
  PETITION: 'دادخواست',
  CONTRACT: 'قرارداد',
  COURT_RULING: 'رأی دادگاه',
  JUDICIAL_NOTICE: 'ابلاغیه قضایی',
};

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  PENDING_LAWYER_APPROVAL: 'در انتظار تأیید وکیل',
  APPROVED: 'تأیید و اجراشده',
  REJECTED: 'رد و ارجاع به اصلاح',
};

export const RISK_LEVEL_LABELS: Record<ApprovalRiskLevel, string> = {
  HIGH: 'اثر حقوقی بالا',
  MEDIUM: 'اثر حقوقی متوسط',
  LOW: 'اقدام اداری کنترل‌شده',
};

export const CALENDAR_EVENT_LABELS: Record<CalendarEventType, string> = {
  HEARING: 'جلسه رسیدگی',
  DEADLINE: 'مهلت قانونی',
  CLIENT_MEETING: 'جلسه با موکل',
  FILING: 'ثبت اوراق قضایی',
};

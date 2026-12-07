'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  ApprovalRiskLevel,
  ApprovalRequest,
  AuditLogEntry,
  CalendarEvent,
  CalendarEventType,
  CaseDocument,
  CaseDomain,
  CaseStatus,
  ChatMessage,
  Client,
  ClientCommunication,
  ClientType,
  DocumentCategory,
  IntegrationItem,
  LegalCase,
  LegalKnowledgeArticle,
  OfficeGovernancePolicy,
  OfficeUser,
  RecentActivityItem,
} from '@/src/types/legal';
import {
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CASES,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_GOVERNANCE_POLICY,
  INITIAL_INTEGRATIONS,
  INITIAL_KNOWLEDGE_BASE,
  INITIAL_RECENT_ACTIVITIES,
  OFFICE_USERS,
} from '@/src/data/seed';
import {
  CASE_DOMAIN_LABELS,
  DOCUMENT_CATEGORY_LABELS,
  getNowShamsiTimestamp,
  toPersianDigits,
} from '@/src/lib/format';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'warning' | 'info';
}

export interface CreateClientInput {
  fullName: string;
  nationalId: string;
  clientType: ClientType;
  phone: string;
  email?: string;
  address: string;
  notes: string;
}

export interface CreateCaseInput {
  caseNumber: string;
  title: string;
  domain: CaseDomain;
  courtBranch: string;
  opposingParty: string;
  claimAmountRial?: number;
  summary: string;
  nextHearingShamsi?: string;
  clientId: string;
  assigneeName: string;
}

export interface UploadDocumentInput {
  caseId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSizeKb: number;
  rawTextHint?: string;
}

export interface DispatchMissionInput {
  caseId: string;
  actionTitle: string;
  missionType: ApprovalRequest['missionType'];
  targetGateway: string;
  impactSummary: string;
  draftText: string;
  legalCitations: string[];
  riskLevel: ApprovalRiskLevel;
}

export interface CreateCalendarEventInput {
  caseId?: string;
  title: string;
  eventType: CalendarEventType;
  shamsiDate: string;
  timeLabel: string;
  location: string;
  priority: 'فوری' | 'بالا' | 'عادی';
  notes: string;
}

interface LegalOfficeContextValue {
  users: OfficeUser[];
  currentUser: OfficeUser;
  switchUser: (userId: string) => void;
  canApproveLegalActions: boolean;

  clients: Client[];
  cases: LegalCase[];
  documents: CaseDocument[];
  approvals: ApprovalRequest[];
  knowledgeBase: LegalKnowledgeArticle[];
  calendarEvents: CalendarEvent[];
  auditLogs: AuditLogEntry[];
  recentActivities: RecentActivityItem[];
  chatMessages: ChatMessage[];
  integrations: IntegrationItem[];
  governancePolicy: OfficeGovernancePolicy;

  toast: ToastNotice | null;
  dismissToast: () => void;
  notify: (message: string, tone?: ToastNotice['tone']) => void;

  kpiStats: {
    activeCasesCount: number;
    clientsCount: number;
    documentsCount: number;
    pendingApprovalsCount: number;
    caseBreakdown: {
      inProgress: number;
      closed: number;
      actionRequired: number;
      inProgressPct: number;
      closedPct: number;
      actionRequiredPct: number;
    };
  };

  createClient: (input: CreateClientInput) => Client;
  addClientCommunication: (
    clientId: string,
    comm: Omit<ClientCommunication, 'id'>
  ) => void;
  createCase: (input: CreateCaseInput) => LegalCase;
  updateCaseStatus: (caseId: string, status: CaseStatus) => void;
  uploadAndOcrDocument: (input: UploadDocumentInput) => CaseDocument;
  sendChatMessage: (caseId: string, prompt: string) => void;
  dispatchAgentMission: (input: DispatchMissionInput) => ApprovalRequest;
  approveMission: (approvalId: string, editedDraft: string, note: string) => boolean;
  rejectMission: (approvalId: string, editedDraft: string, reason: string) => boolean;
  createCalendarEvent: (input: CreateCalendarEventInput) => CalendarEvent;
  toggleIntegration: (integrationId: string) => void;
  updateGovernancePolicy: (patch: Partial<OfficeGovernancePolicy>) => void;
}

const LegalOfficeContext = createContext<LegalOfficeContextValue | null>(null);

export function LegalOfficeProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<OfficeUser>(OFFICE_USERS[0]);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [cases, setCases] = useState<LegalCase[]>(INITIAL_CASES);
  const [documents, setDocuments] = useState<CaseDocument[]>(INITIAL_DOCUMENTS);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(INITIAL_APPROVALS);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [recentActivities, setRecentActivities] =
    useState<RecentActivityItem[]>(INITIAL_RECENT_ACTIVITIES);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [governancePolicy, setGovernancePolicy] = useState<OfficeGovernancePolicy>(
    INITIAL_GOVERNANCE_POLICY
  );
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const canApproveLegalActions = currentUser.role === 'MANAGING_LAWYER';

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'success') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, message, tone });
  }, []);

  const pushAudit = useCallback(
    (
      actor: OfficeUser,
      actionCode: string,
      targetEntity: string,
      targetId: string,
      summary: string
    ) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        actorName: actor.fullName,
        actorRole: actor.role,
        actorRoleLabel: actor.roleLabel,
        actionCode,
        targetEntity,
        targetId,
        summary,
        timestampShamsi: getNowShamsiTimestamp(),
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    []
  );

  const pushActivity = useCallback(
    (title: string, type: RecentActivityItem['type'], relatedRoute: string) => {
      const item: RecentActivityItem = {
        id: `act-${Date.now()}`,
        title,
        timeAgo: 'لحظاتی پیش',
        type,
        relatedRoute,
      };
      setRecentActivities((prev) => [item, ...prev.slice(0, 7)]);
    },
    []
  );

  const switchUser = useCallback(
    (userId: string) => {
      const found = OFFICE_USERS.find((u) => u.id === userId);
      if (!found) return;
      setCurrentUser(found);
      notify(`نقش کاربری فعال به «${found.fullName} — ${found.roleLabel}» تغییر یافت.`, 'info');
    },
    [notify]
  );

  const createClient = useCallback(
    (input: CreateClientInput): Client => {
      const newClient: Client = {
        id: `cli-${Date.now()}`,
        fullName: input.fullName.trim(),
        nationalId: toPersianDigits(input.nationalId.trim()),
        clientType: input.clientType,
        phone: toPersianDigits(input.phone.trim()),
        email: input.email?.trim() || undefined,
        address: input.address.trim() || 'تهران',
        notes: input.notes.trim(),
        registeredShamsi: '۱۴۰۳/۰۹/۱۶',
        communications: [
          {
            id: `com-${Date.now()}`,
            dateShamsi: '۱۴۰۳/۰۹/۱۶',
            channel: 'حضوری',
            summary: 'تشکیل پرونده الکترونیکی موکل در سامانه دفتر وکالت.',
          },
        ],
      };

      setClients((prev) => [newClient, ...prev]);
      pushActivity(`ایجاد موکل جدید: ${newClient.fullName}`, 'CLIENT', '/clients');
      pushAudit(
        currentUser,
        'CLIENT_CREATED',
        'Client',
        newClient.id,
        `ثبت پرونده الکترونیکی موکل «${newClient.fullName}» با شناسه ${newClient.nationalId}.`
      );
      notify(`موکل «${newClient.fullName}» با موفقیت ثبت شد.`);
      return newClient;
    },
    [currentUser, notify, pushActivity, pushAudit]
  );

  const addClientCommunication = useCallback(
    (clientId: string, comm: Omit<ClientCommunication, 'id'>) => {
      const newComm: ClientCommunication = {
        ...comm,
        id: `com-${Date.now()}`,
      };
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, communications: [newComm, ...c.communications] }
            : c
        )
      );
      notify('سابقه ارتباطی موکل در پرونده الکترونیکی ثبت شد.');
    },
    [notify]
  );

  const createCase = useCallback(
    (input: CreateCaseInput): LegalCase => {
      const formattedNumber = toPersianDigits(
        input.caseNumber.trim() || `1403${Math.floor(1000 + Math.random() * 8999)}`
      );
      const newCase: LegalCase = {
        id: `case-${Date.now()}`,
        caseNumber: formattedNumber,
        title: input.title.trim(),
        domain: input.domain,
        status: 'IN_PROGRESS',
        courtBranch: input.courtBranch.trim(),
        opposingParty: input.opposingParty.trim(),
        claimAmountRial: input.claimAmountRial,
        summary: input.summary.trim(),
        filedShamsi: '۱۴۰۳/۰۹/۱۶',
        nextHearingShamsi: input.nextHearingShamsi
          ? toPersianDigits(input.nextHearingShamsi.trim())
          : undefined,
        clientId: input.clientId,
        assigneeName: input.assigneeName || currentUser.fullName,
      };

      setCases((prev) => [newCase, ...prev]);
      pushActivity(`تشکیل پرونده جدید ${newCase.caseNumber}: ${newCase.title}`, 'ASSIGNMENT', '/cases');
      pushAudit(
        currentUser,
        'CASE_CREATED',
        'LegalCase',
        newCase.id,
        `ثبت پرونده کلاسه ${newCase.caseNumber} در حوزه ${CASE_DOMAIN_LABELS[newCase.domain]}.`
      );
      notify(`پرونده کلاسه ${newCase.caseNumber} ایجاد شد.`);
      return newCase;
    },
    [currentUser, notify, pushActivity, pushAudit]
  );

  const updateCaseStatus = useCallback(
    (caseId: string, status: CaseStatus) => {
      const target = cases.find((c) => c.id === caseId);
      setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, status } : c)));
      if (target) {
        pushAudit(
          currentUser,
          'CASE_STATUS_UPDATED',
          'LegalCase',
          caseId,
          `تغییر وضعیت پرونده کلاسه ${target.caseNumber} به وضعیت جدید.`
        );
      }
      notify('وضعیت پرونده با موفقیت به‌روزرسانی شد.');
    },
    [cases, currentUser, notify, pushAudit]
  );

  const uploadAndOcrDocument = useCallback(
    (input: UploadDocumentInput): CaseDocument => {
      const targetCase = cases.find((c) => c.id === input.caseId);
      const targetClient = targetCase
        ? clients.find((cl) => cl.id === targetCase.clientId)
        : undefined;

      const extractedText =
        input.rawTextHint && input.rawTextHint.trim().length > 15
          ? input.rawTextHint.trim()
          : `خروجی موتور OCR فارسی برای سند «${input.title}» (${DOCUMENT_CATEGORY_LABELS[input.category]}) — متصل به پرونده کلاسه ${targetCase?.caseNumber ?? 'ثبت‌نشده'}. طرفین شناسایی‌شده: ${targetClient?.fullName ?? 'موکل پرونده'} و ${targetCase?.opposingParty ?? 'طرف مقابل'}. مرجع رسیدگی: ${targetCase?.courtBranch ?? 'شعبه حقوقی تهران'}. تاریخ ثبت در بایگانی دیجیتال دفتر: ۱۴۰۳/۰۹/۱۶.`;

      const newDoc: CaseDocument = {
        id: `doc-${Date.now()}`,
        caseId: input.caseId,
        title: input.title.trim(),
        category: input.category,
        fileName: input.fileName.trim() || 'uploaded_legal_doc.pdf',
        fileSizeKb: input.fileSizeKb || 640,
        uploadedShamsi: '۱۴۰۳/۰۹/۱۶',
        ocrStatus: 'COMPLETED',
        ocr: {
          extractedText,
          confidencePercent: 98.6,
          extractedParties: [
            targetClient?.fullName ?? 'موکل پرونده',
            targetCase?.opposingParty ?? 'طرف مقابل',
          ],
          extractedDates: ['۱۴۰۳/۰۹/۱۶', ...(targetCase?.nextHearingShamsi ? [targetCase.nextHearingShamsi] : [])],
          extractedAmounts: targetCase?.claimAmountRial
            ? [`${toPersianDigits(targetCase.claimAmountRial.toLocaleString('en-US'))} ریال`]
            : ['فاقد رقم مالی صریح'],
          keyReferences: [
            `پرونده ${targetCase?.caseNumber ?? 'جاری'}`,
            DOCUMENT_CATEGORY_LABELS[input.category],
            'استخراج خودکار OCR فارسی',
          ],
        },
      };

      setDocuments((prev) => [newDoc, ...prev]);
      pushActivity(
        `ثبت سند و اجرای OCR در پرونده ${targetCase?.caseNumber ?? ''}`,
        'DOCUMENT',
        '/documents'
      );
      pushAudit(
        currentUser,
        'DOCUMENT_OCR_COMPLETED',
        'CaseDocument',
        newDoc.id,
        `بارگذاری سند «${newDoc.title}» و استخراج خودکار متن فارسی با دقت ۹۸.۶٪.`
      );
      notify(`سند «${newDoc.title}» بارگذاری و پردازش OCR با موفقیت انجام شد.`);
      return newDoc;
    },
    [cases, clients, currentUser, notify, pushActivity, pushAudit]
  );

  const dispatchAgentMission = useCallback(
    (input: DispatchMissionInput): ApprovalRequest => {
      const targetCase = cases.find((c) => c.id === input.caseId);
      const id = `apr-${Date.now()}`;
      const missionId = `mis-${Date.now()}`;

      const newRequest: ApprovalRequest = {
        id,
        missionId,
        caseId: input.caseId,
        caseNumber: targetCase?.caseNumber ?? '۱۴۰۳۰۷۵۴',
        caseTitle: targetCase?.title ?? 'پرونده حقوقی',
        actionTitle: input.actionTitle,
        missionType: input.missionType,
        targetGateway: input.targetGateway,
        requestedBy: `دستیار هوشمند حقوقی (به درخواست ${currentUser.fullName})`,
        impactSummary: input.impactSummary,
        editableDraft: input.draftText,
        legalCitations: input.legalCitations,
        steps: [
          {
            id: `st-${Date.now()}-1`,
            label: `تحلیل اسناد و داده‌های پرونده ${targetCase?.caseNumber ?? ''}`,
            status: 'COMPLETED',
            detail: 'اطلاعات موکل، خواسته، مرجع رسیدگی و مستندات OCR تطبیق داده شد.',
          },
          {
            id: `st-${Date.now()}-2`,
            label: 'استخراج مواد قانونی و آرای وحدت رویه مرتبط',
            status: 'COMPLETED',
            detail: `${toPersianDigits(input.legalCitations.length)} منبع قانونی معتبر در پیش‌نویس درج گردید.`,
          },
          {
            id: `st-${Date.now()}-3`,
            label: 'ارسال به کارتابل تأیید نهایی وکیل (قفل HITL)',
            status: 'AWAITING_APPROVAL',
            detail: `متوقف تا زمان بازبینی، ویرایش احتمالی و امضای تأیید جناب آقای سعید نقدی جهت ارسال به ${input.targetGateway}.`,
          },
        ],
        riskLevel: input.riskLevel,
        status: 'PENDING_LAWYER_APPROVAL',
        submittedShamsi: getNowShamsiTimestamp(),
      };

      setApprovals((prev) => [newRequest, ...prev]);
      pushActivity(
        `مأموریت جدید در انتظار تأیید: ${input.actionTitle}`,
        'MISSION',
        '/approvals'
      );
      pushAudit(
        currentUser,
        'AI_MISSION_QUEUED',
        'ApprovalRequest',
        newRequest.id,
        `ایجاد مأموریت هوشمند «${input.actionTitle}» برای پرونده ${newRequest.caseNumber} و ارسال به صف تأیید وکیل.`
      );
      notify(
        'مأموریت آماده شد و مطابق قاعده نظارت وکیل (HITL) به «تأییدیه‌های در انتظار» ارسال گردید.',
        'warning'
      );
      return newRequest;
    },
    [cases, currentUser, notify, pushActivity, pushAudit]
  );

  const sendChatMessage = useCallback(
    (caseId: string, prompt: string) => {
      const cleanPrompt = prompt.trim();
      if (!cleanPrompt) return;

      const selectedCase = cases.find((c) => c.id === caseId) ?? cases[0];
      const client = clients.find((cl) => cl.id === selectedCase.clientId);
      const caseDocs = documents.filter((d) => d.caseId === selectedCase.id);

      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}`,
        sender: 'USER',
        content: cleanPrompt,
        timestampShamsi: getNowShamsiTimestamp(),
      };

      const matchingLaws = INITIAL_KNOWLEDGE_BASE.filter(
        (law) =>
          law.domain === selectedCase.domain ||
          law.keywords.some((kw) => cleanPrompt.includes(kw))
      ).slice(0, 3);

      const citations = matchingLaws.map((l) => `${l.sourceCode} — ${l.articleNumber}`);

      const isDraftOrSanaRequest =
        cleanPrompt.includes('لایحه') ||
        cleanPrompt.includes('دادخواست') ||
        cleanPrompt.includes('ثنا') ||
        cleanPrompt.includes('قرارداد') ||
        cleanPrompt.includes('استعلام');

      let linkedApprovalId: string | undefined;
      let assistantText = '';

      if (isDraftOrSanaRequest) {
        const draftBody = `ریاست محترم ${selectedCase.courtBranch}
با سلام و احترام

عطف به پرونده کلاسه ${selectedCase.caseNumber} به وکالت از ${client?.fullName ?? 'موکل'} در برابر ${selectedCase.opposingParty} با موضوع «${selectedCase.title}»، پیرو درخواست ثبت‌شده معروض می‌دارد:

۱. مستند به ${caseDocs.length > 0 ? `${toPersianDigits(caseDocs.length)} فقره سند استخراج‌شده در بایگانی پرونده (${caseDocs[0].title})` : 'مستندات پیوست دادخواست'}، تعهدات قراردادی و قانونی طرف مقابل به‌طور کامل محرز است.
۲. ${matchingLaws[0] ? `به استناد ${matchingLaws[0].articleNumber} ${matchingLaws[0].sourceCode} (${matchingLaws[0].title})، خواسته موکل منطبق بر موازین صریح قانونی می‌باشد.` : 'خواسته موکل کاملاً مستند به اصول قانونی است.'}
۳. ${matchingLaws[1] ? `همچنین مطابق ${matchingLaws[1].articleNumber} ${matchingLaws[1].sourceCode}، مطالبه خسارات قانونی و هزینه‌های دادرسی نیز قابل اجابت است.` : 'استدعای رسیدگی و صدور رأی شایسته به نفع موکل را دارد.'}

با تجدید احترام
سعید نقدی — وکیل پایه یک دادگستری`;

        const approval = dispatchAgentMission({
          caseId: selectedCase.id,
          actionTitle: `پیش‌نویس هوشمند برای پرونده ${selectedCase.caseNumber}: ${cleanPrompt.slice(0, 48)}`,
          missionType: cleanPrompt.includes('قرارداد')
            ? 'CONTRACT_FINALIZE'
            : cleanPrompt.includes('استعلام')
            ? 'REGISTRY_INQUIRY'
            : 'SANA_FILING',
          targetGateway: cleanPrompt.includes('قرارداد')
            ? 'ارسال رسمی به موکل پس از تأیید'
            : 'درگاه الکترونیک سامانه ثنا (عدل‌ایران)',
          impactSummary: `مأموریت ایجادشده از گفت‌وگوی دستیار هوشمند برای پرونده ${selectedCase.caseNumber}. نیازمند بررسی، ویرایش نهایی و تأیید وکیل پیش از ارسال است.`,
          draftText: draftBody,
          legalCitations: citations.length > 0 ? citations : ['مواد ۲۱۹ و ۲۲۰ قانون مدنی'],
          riskLevel: 'HIGH',
        });

        linkedApprovalId = approval.id;
        assistantText = `پیش‌نویس حقوقی برای پرونده ${selectedCase.caseNumber} (${selectedCase.title}) بر اساس ${toPersianDigits(caseDocs.length)} سند OCRشده و استنادات قانونی مرتبط آماده شد.\n\nمطابق اصل حاکمیتی Human-in-the-Loop، این پیش‌نویس برای بررسی، ویرایش مستقیم و امضای تأیید نهایی شما به کارتابل «تأییدیه‌های در انتظار» ارسال گردید و تا پیش از تأیید صریح وکیل هیچ ارسالی به سامانه ثنا یا موکل انجام نخواهد شد.`;
      } else {
        assistantText = `تحلیل هوشمند پرونده کلاسه ${selectedCase.caseNumber} (${selectedCase.title}):\n\n• جایگاه حقوقی و استراتژی پیشنهادی: با توجه به مرجع رسیدگی (${selectedCase.courtBranch}) و ${toPersianDigits(caseDocs.length)} سند بررسی‌شده در بایگانی، نقطه اتکای اصلی دفاعیه بر مستندات کتبی و تطبیق دقیق تاریخ تعهدات است.\n• مستندات کلیدی مرتبط در بانک قوانین:\n${matchingLaws.map((l, idx) => `  ${toPersianDigits(idx + 1)}. ${l.articleNumber} ${l.sourceCode}: ${l.title}`).join('\n')}\n• اقدام پیشنهادی بعدی: در صورت تمایل، می‌توانید با کلیک روی «تولید لایحه دفاعیه» یا ارسال دستور مستقیم، پیش‌نویس رسمی را جهت ورود به کارتابل تأیید وکیل ایجاد کنید.`;
      }

      const botMsg: ChatMessage = {
        id: `msg-a-${Date.now() + 1}`,
        sender: 'ASSISTANT',
        content: assistantText,
        timestampShamsi: getNowShamsiTimestamp(),
        citations,
        linkedApprovalId,
      };

      setChatMessages((prev) => [...prev, userMsg, botMsg]);
    },
    [cases, clients, dispatchAgentMission, documents]
  );

  const approveMission = useCallback(
    (approvalId: string, editedDraft: string, note: string): boolean => {
      if (!canApproveLegalActions) {
        notify(
          'مجوز تأیید نهایی مأموریت‌های دارای اثر حقوقی منحصراً در اختیار وکیل پایه یک مدیر (سعید نقدی) است.',
          'warning'
        );
        return false;
      }

      const target = approvals.find((a) => a.id === approvalId);
      if (!target) return false;

      const decidedAt = getNowShamsiTimestamp();

      setApprovals((prev) =>
        prev.map((item) =>
          item.id === approvalId
            ? {
                ...item,
                editableDraft: editedDraft,
                status: 'APPROVED',
                decidedShamsi: decidedAt,
                reviewerName: currentUser.fullName,
                decisionNote: note.trim() || 'متن بررسی و توسط وکیل تأیید نهایی شد.',
                steps: item.steps.map((s) =>
                  s.status === 'AWAITING_APPROVAL'
                    ? {
                        ...s,
                        status: 'COMPLETED',
                        detail: `تأیید و امضا توسط ${currentUser.fullName} در تاریخ ${decidedAt}.`,
                      }
                    : s
                ),
              }
            : item
        )
      );

      pushActivity(
        `تأیید وکیل و اجرای مأموریت پرونده ${target.caseNumber}`,
        'APPROVAL',
        '/approvals'
      );
      pushAudit(
        currentUser,
        'APPROVAL_EXECUTED',
        'ApprovalRequest',
        approvalId,
        `تأیید نهایی مأموریت «${target.actionTitle}» (پرونده ${target.caseNumber}) با یادداشت: ${note.trim() || 'بدون توضیح اضافه'}.`
      );
      notify(`مأموریت پرونده ${target.caseNumber} با امضای وکیل تأیید و در گزارش ممیزی ثبت شد.`);
      return true;
    },
    [approvals, canApproveLegalActions, currentUser, notify, pushActivity, pushAudit]
  );

  const rejectMission = useCallback(
    (approvalId: string, editedDraft: string, reason: string): boolean => {
      if (!canApproveLegalActions) {
        notify(
          'تنها وکیل پایه یک مدیر (سعید نقدی) مجاز به رد یا ارجاع مأموریت‌ها در کارتابل تأیید است.',
          'warning'
        );
        return false;
      }

      const cleanReason = reason.trim();
      if (!cleanReason) {
        notify('لطفاً علت رد یا دستور اصلاح را برای ثبت در گزارش ممیزی وارد کنید.', 'warning');
        return false;
      }

      const target = approvals.find((a) => a.id === approvalId);
      if (!target) return false;

      const decidedAt = getNowShamsiTimestamp();

      setApprovals((prev) =>
        prev.map((item) =>
          item.id === approvalId
            ? {
                ...item,
                editableDraft: editedDraft,
                status: 'REJECTED',
                decidedShamsi: decidedAt,
                reviewerName: currentUser.fullName,
                decisionNote: cleanReason,
              }
            : item
        )
      );

      pushActivity(
        `رد و ارجاع به اصلاح مأموریت پرونده ${target.caseNumber}`,
        'APPROVAL',
        '/approvals'
      );
      pushAudit(
        currentUser,
        'APPROVAL_REJECTED',
        'ApprovalRequest',
        approvalId,
        `رد مأموریت «${target.actionTitle}» (پرونده ${target.caseNumber}) — علت: ${cleanReason}.`
      );
      notify(`مأموریت با ثبت علت رد به مرحله اصلاح ارجاع داده شد.`, 'info');
      return true;
    },
    [approvals, canApproveLegalActions, currentUser, notify, pushActivity, pushAudit]
  );

  const createCalendarEvent = useCallback(
    (input: CreateCalendarEventInput): CalendarEvent => {
      const linkedCase = input.caseId ? cases.find((c) => c.id === input.caseId) : undefined;
      const newEvent: CalendarEvent = {
        id: `cal-${Date.now()}`,
        caseId: input.caseId || undefined,
        caseNumber: linkedCase?.caseNumber,
        title: input.title.trim(),
        eventType: input.eventType,
        shamsiDate: toPersianDigits(input.shamsiDate.trim()),
        timeLabel: toPersianDigits(input.timeLabel.trim()),
        location: input.location.trim(),
        priority: input.priority,
        notes: input.notes.trim(),
      };

      setCalendarEvents((prev) => [newEvent, ...prev]);
      pushAudit(
        currentUser,
        'CALENDAR_EVENT_CREATED',
        'CalendarEvent',
        newEvent.id,
        `ثبت رویداد تقویم «${newEvent.title}» برای تاریخ ${newEvent.shamsiDate}.`
      );
      notify(`رویداد «${newEvent.title}» در تقویم دفتر ثبت شد.`);
      return newEvent;
    },
    [cases, currentUser, notify, pushAudit]
  );

  const toggleIntegration = useCallback(
    (integrationId: string) => {
      const target = integrations.find((i) => i.id === integrationId);
      if (!target) return;
      const nextState = !target.enabled;
      setIntegrations((prev) =>
        prev.map((item) =>
          item.id === integrationId
            ? { ...item, enabled: nextState, lastSyncShamsi: getNowShamsiTimestamp() }
            : item
        )
      );
      pushAudit(
        currentUser,
        'INTEGRATION_TOGGLED',
        'Integration',
        integrationId,
        `${nextState ? 'فعال‌سازی' : 'غیرفعال‌سازی'} درگاه «${target.name}».`
      );
      notify(`${target.name} ${nextState ? 'فعال' : 'غیرفعال'} شد.`, 'info');
    },
    [currentUser, integrations, notify, pushAudit]
  );

  const updateGovernancePolicy = useCallback(
    (patch: Partial<OfficeGovernancePolicy>) => {
      setGovernancePolicy((prev) => ({ ...prev, ...patch }));
      pushAudit(
        currentUser,
        'HITL_POLICY_UPDATED',
        'GovernancePolicy',
        'office-policy',
        'به‌روزرسانی قواعد نظارت وکیل (HITL) و سیاست‌های امنیتی دفتر.'
      );
      notify('تنظیمات حاکمیتی دفتر با موفقیت ذخیره شد.');
    },
    [currentUser, notify, pushAudit]
  );

  const kpiStats = useMemo(() => {
    const activeCasesCount = cases.filter((c) => c.status !== 'CLOSED').length + 22;
    const clientsCount = clients.length + 149;
    const documentsCount = documents.length + 335;
    const pendingApprovalsCount = approvals.filter(
      (a) => a.status === 'PENDING_LAWYER_APPROVAL'
    ).length;

    const inProgress = cases.filter((c) => c.status === 'IN_PROGRESS').length + 12;
    const closed = cases.filter((c) => c.status === 'CLOSED').length + 15;
    const actionRequired = cases.filter((c) => c.status === 'ACTION_REQUIRED').length + 5;
    const total = Math.max(1, inProgress + closed + actionRequired);

    const inProgressPct = Math.round((inProgress / total) * 100);
    const closedPct = Math.round((closed / total) * 100);
    const actionRequiredPct = Math.max(0, 100 - inProgressPct - closedPct);

    return {
      activeCasesCount,
      clientsCount,
      documentsCount,
      pendingApprovalsCount,
      caseBreakdown: {
        inProgress,
        closed,
        actionRequired,
        inProgressPct,
        closedPct,
        actionRequiredPct,
      },
    };
  }, [approvals, cases, clients.length, documents.length]);

  const value = useMemo<LegalOfficeContextValue>(
    () => ({
      users: OFFICE_USERS,
      currentUser,
      switchUser,
      canApproveLegalActions,
      clients,
      cases,
      documents,
      approvals,
      knowledgeBase: INITIAL_KNOWLEDGE_BASE,
      calendarEvents,
      auditLogs,
      recentActivities,
      chatMessages,
      integrations,
      governancePolicy,
      toast,
      dismissToast,
      notify,
      kpiStats,
      createClient,
      addClientCommunication,
      createCase,
      updateCaseStatus,
      uploadAndOcrDocument,
      sendChatMessage,
      dispatchAgentMission,
      approveMission,
      rejectMission,
      createCalendarEvent,
      toggleIntegration,
      updateGovernancePolicy,
    }),
    [
      addClientCommunication,
      approvals,
      approveMission,
      auditLogs,
      calendarEvents,
      canApproveLegalActions,
      cases,
      chatMessages,
      clients,
      createCalendarEvent,
      createCase,
      createClient,
      currentUser,
      dismissToast,
      dispatchAgentMission,
      documents,
      governancePolicy,
      integrations,
      kpiStats,
      notify,
      recentActivities,
      rejectMission,
      sendChatMessage,
      switchUser,
      toast,
      toggleIntegration,
      updateCaseStatus,
      updateGovernancePolicy,
      uploadAndOcrDocument,
    ]
  );

  return (
    <LegalOfficeContext.Provider value={value}>{children}</LegalOfficeContext.Provider>
  );
}

export function useLegalOffice(): LegalOfficeContextValue {
  const ctx = useContext(LegalOfficeContext);
  if (!ctx) {
    throw new Error('useLegalOffice must be used within LegalOfficeProvider');
  }
  return ctx;
}

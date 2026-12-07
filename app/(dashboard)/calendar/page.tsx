'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Clock, MapPin, Plus, X } from 'lucide-react';
import { useLegalOffice } from '@/src/context/LegalOfficeContext';
import { CalendarEventType } from '@/src/types/legal';
import { CALENDAR_EVENT_LABELS, toPersianDigits } from '@/src/lib/format';

export default function CalendarPage() {
  const { calendarEvents, cases, createCalendarEvent } = useLegalOffice();
  const [typeFilter, setTypeFilter] = useState<'ALL' | CalendarEventType>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  // Add event form
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState<CalendarEventType>('HEARING');
  const [caseId, setCaseId] = useState(cases[0]?.id ?? '');
  const [shamsiDate, setShamsiDate] = useState('۱۴۰۳/۱۰/۰۵');
  const [timeLabel, setTimeLabel] = useState('۱۰:۰۰');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState<'فوری' | 'بالا' | 'عادی'>('بالا');
  const [notes, setNotes] = useState('');

  const filteredEvents = useMemo(
    () =>
      calendarEvents.filter((ev) =>
        typeFilter === 'ALL' ? true : ev.eventType === typeFilter
      ),
    [calendarEvents, typeFilter]
  );

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !shamsiDate.trim()) return;
    createCalendarEvent({
      caseId: caseId || undefined,
      title,
      eventType,
      shamsiDate,
      timeLabel,
      location: location || 'دفتر وکالت سعید نقدی',
      priority,
      notes,
    });
    setTitle('');
    setLocation('');
    setNotes('');
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F294A]">
            تقویم جلسات دادگاه و مهلت‌های قانونی
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            زمان‌بندی اوقات رسیدگی، مواعد قانونی واخواهی و تجدیدنظر و جلسات مشاوره موکلان به تقویم شمسی
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#163660] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 text-[#F6DC7A]" />
          <span>ثبت جلسه یا مهلت جدید</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {(
            [
              { key: 'ALL', label: 'همه رویدادها' },
              { key: 'HEARING', label: 'جلسات رسیدگی' },
              { key: 'DEADLINE', label: 'مهلت‌های قانونی' },
              { key: 'CLIENT_MEETING', label: 'جلسات موکلان' },
              { key: 'FILING', label: 'ثبت اوراق قضایی' },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setTypeFilter(f.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                typeFilter === f.key
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="persian-nums text-xs text-slate-500">
          تعداد رویدادهای پیش‌رو: {toPersianDigits(filteredEvents.length)} مورد
        </span>
      </div>

      {/* Events Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredEvents.map((ev) => (
          <div
            key={ev.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] persian-nums">
                <span className="font-bold text-[#1E40AF]">
                  {CALENDAR_EVENT_LABELS[ev.eventType]}
                  {ev.caseNumber ? ` · پرونده ${ev.caseNumber}` : ''}
                </span>
                <span
                  className={`font-bold ${
                    ev.priority === 'فوری'
                      ? 'text-red-700'
                      : ev.priority === 'بالا'
                      ? 'text-amber-700'
                      : 'text-slate-600'
                  }`}
                >
                  اولویت {ev.priority}
                </span>
              </div>

              <h2 className="mt-1.5 text-sm font-bold text-[#0F294A] leading-snug">
                {ev.title}
              </h2>

              <div className="mt-3 space-y-1.5 text-xs text-slate-600 persian-nums">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                  <span>تاریخ: {ev.shamsiDate}</span>
                  <span>·</span>
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span>ساعت {ev.timeLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{ev.location}</span>
                </div>
              </div>

              {ev.notes && (
                <p className="mt-3 rounded-xl bg-[#F8FAFC] p-3 text-xs leading-relaxed text-slate-600">
                  {ev.notes}
                </p>
              )}
            </div>

            {ev.caseId && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                <Link
                  href="/cases"
                  className="text-xs font-bold text-[#1E40AF] hover:underline"
                >
                  مشاهده پرونده مرتبط
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Event Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-slide-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#0F294A]">ثبت جلسه یا مهلت قانونی</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  عنوان رویداد *
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: آخرین مهلت تقدیم دادخواست تجدیدنظر"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">نوع رویداد</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as CalendarEventType)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    <option value="HEARING">جلسه رسیدگی</option>
                    <option value="DEADLINE">مهلت قانونی</option>
                    <option value="CLIENT_MEETING">جلسه با موکل</option>
                    <option value="FILING">ثبت اوراق قضایی</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">اولویت</label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as 'فوری' | 'بالا' | 'عادی')
                    }
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    <option value="فوری">فوری</option>
                    <option value="بالا">بالا</option>
                    <option value="عادی">عادی</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    تاریخ شمسی *
                  </label>
                  <input
                    required
                    type="text"
                    value={shamsiDate}
                    onChange={(e) => setShamsiDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs persian-nums focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">ساعت</label>
                  <input
                    type="text"
                    value={timeLabel}
                    onChange={(e) => setTimeLabel(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs persian-nums focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    پرونده مرتبط
                  </label>
                  <select
                    value={caseId}
                    onChange={(e) => setCaseId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  >
                    <option value="">عمومی دفتر</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.caseNumber} — {c.title.slice(0, 26)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    محل / شعبه
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="مجتمع قضایی یا دفتر وکالت"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  یادداشت و مدارک موردنیاز
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F294A] px-5 py-2 text-xs font-bold text-white hover:bg-[#163660]"
                >
                  ثبت در تقویم
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

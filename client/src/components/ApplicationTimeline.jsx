import { Check, Clock, XCircle, Calendar, Award } from 'lucide-react';
import { formatDate } from '../utils/formatters';

const PIPELINE_STEPS = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Hired',
];

export function ApplicationTimeline({ status, statusHistory = [] }) {
  const isRejected = status === 'Rejected';
  const currentIdx = PIPELINE_STEPS.indexOf(status);

  return (
    <div className="space-y-6">
      {/* Horizontal step indicator */}
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[540px] items-center justify-between gap-2">
          {PIPELINE_STEPS.map((step, index) => {
            const completed = !isRejected && currentIdx >= index;
            const isCurrent = !isRejected && currentIdx === index;

            return (
              <div key={step} className="flex flex-1 items-center">
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${
                      completed
                        ? 'border-[#16A34A] bg-[#16A34A] text-white'
                        : isCurrent
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                          : 'border-slate-200 bg-white text-slate-400'
                    }`}
                  >
                    {completed ? (
                      step === 'Hired' ? (
                        <Award className="h-4 w-4" />
                      ) : step === 'Interview Scheduled' ? (
                        <Calendar className="h-4 w-4" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )
                    ) : (
                      index + 1
                    )}
                  </div>
                  <span
                    className={`mt-1.5 text-xs font-semibold ${
                      completed ? 'text-[#172033]' : 'text-[#64748B]'
                    }`}
                  >
                    {step}
                  </span>
                </div>
                {index < PIPELINE_STEPS.length - 1 && (
                  <div
                    className={`mx-2 h-0.5 flex-1 rounded ${
                      !isRejected && currentIdx > index ? 'bg-[#16A34A]' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {isRejected && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span className="font-medium">
            This application was marked as Rejected. Check the activity log below for details.
          </span>
        </div>
      )}

      {/* Chronological History Log */}
      <div>
        <h4 className="mb-3 text-sm font-semibold text-[#142D5E]">Status Activity History</h4>
        {statusHistory.length === 0 ? (
          <p className="text-sm text-[#64748B]">No status updates recorded yet.</p>
        ) : (
          <ol className="relative space-y-4 border-l-2 border-slate-200 pl-5">
            {[...statusHistory].reverse().map((item, idx) => (
              <li key={item._id || idx} className="relative">
                <span className="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563EB] ring-4 ring-white">
                  <Clock className="h-2.5 w-2.5 text-white" />
                </span>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#172033]">
                      {item.previousStatus
                        ? `${item.previousStatus} → ${item.newStatus}`
                        : item.newStatus}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      {formatDate(item.timestamp)}
                    </span>
                  </div>
                  {item.note && (
                    <p className="mt-1 text-xs text-[#64748B]">{item.note}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export default ApplicationTimeline;

import {
  DeliverableStatus,
  ReplyChangeStatus,
  RequirementStatus,
} from '../types';

type AnyStatus = RequirementStatus | DeliverableStatus | ReplyChangeStatus;

const STATUS_CONFIG: Record<
  AnyStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  CONFIRMED: {
    label: 'CONFIRMED',
    bg: 'bg-[#C7FF36]',
    text: 'text-[#171411]',
    border: 'border-[#171411]',
  },
  UNCLEAR: {
    label: 'UNCLEAR',
    bg: 'bg-[#F7E84A]',
    text: 'text-[#171411]',
    border: 'border-[#171411]',
  },
  MISSING: {
    label: 'MISSING',
    bg: 'bg-[#FF2E91]',
    text: 'text-[#171411]',
    border: 'border-[#171411]',
  },
  NEEDS_REVIEW: {
    label: 'NEEDS REVIEW',
    bg: 'bg-[#171411]',
    text: 'text-[#F2EBDD]',
    border: 'border-[#171411]',
  },
  TO_BE_CONFIRMED: {
    label: 'TO BE CONFIRMED',
    bg: 'bg-[#F7E84A]',
    text: 'text-[#171411]',
    border: 'border-[#171411]',
  },
  NEW: {
    label: 'NEW',
    bg: 'bg-[#FF2E91]',
    text: 'text-[#171411]',
    border: 'border-[#171411]',
  },
  CHANGED: {
    label: 'CHANGED',
    bg: 'bg-[#3568FF]',
    text: 'text-[#FFFFFF]',
    border: 'border-[#171411]',
  },
  REMOVED: {
    label: 'REMOVED',
    bg: 'bg-[#D93829]',
    text: 'text-[#FFFFFF]',
    border: 'border-[#171411]',
  },
  UNCHANGED: {
    label: 'UNCHANGED',
    bg: 'bg-[#C7FF36]',
    text: 'text-[#171411]',
    border: 'border-[#171411]',
  },
  CONFLICTING: {
    label: 'CONFLICTING',
    bg: 'bg-[#171411]',
    text: 'text-[#FF2E91]',
    border: 'border-[#FF2E91]',
  },
};

export function StatusStamp({ status }: { status: AnyStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-extrabold tracking-[0.08em] uppercase border-2 rounded-[2px] whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      {cfg.label}
    </span>
  );
}

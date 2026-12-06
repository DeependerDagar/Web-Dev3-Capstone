import { useState } from 'react';
import { getCompanyLogoUrl } from '../services/api';

const PALETTES = [
  'from-[#142D5E] to-[#2563EB]',
  'from-[#1E3A8A] to-[#0284C7]',
  'from-[#0F172A] to-[#3B82F6]',
  'from-[#1E293B] to-[#0D9488]',
];

function getInitials(name = 'CB') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CB';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function pickPalette(name = '') {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return PALETTES[sum % PALETTES.length];
}

export function CompanyLogo({ company, size = 'md' }) {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-10 w-10 text-xs rounded-xl'
      : size === 'lg'
        ? 'h-16 w-16 text-lg rounded-2xl'
        : 'h-12 w-12 text-sm rounded-xl';

  const hasUploadedLogo = Boolean(company?._id && company?.logo && !imgError);

  if (hasUploadedLogo) {
    return (
      <img
        src={getCompanyLogoUrl(company._id)}
        alt={`${company.companyName || 'Company'} logo`}
        onError={() => setImgError(true)}
        className={`${dims} shrink-0 border border-slate-200 bg-white object-cover`}
      />
    );
  }

  return (
    <div
      aria-label={`${company?.companyName || 'Company'} initials`}
      className={`${dims} flex shrink-0 items-center justify-center bg-gradient-to-br ${pickPalette(
        company?.companyName
      )} font-display font-bold text-white shadow-sm`}
    >
      {getInitials(company?.companyName)}
    </div>
  );
}

export default CompanyLogo;

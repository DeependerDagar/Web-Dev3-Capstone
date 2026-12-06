/**
 * Rule-based Smart Skill Match Indicator.
 * Compares candidate skills against required job skills without any fabricated AI claims.
 */
const SKILL_ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  reactjs: 'react',
  'react.js': 'react',
  nodejs: 'node.js',
  node: 'node.js',
  expressjs: 'express.js',
  express: 'express.js',
  mongodb: 'mongodb',
  mongo: 'mongodb',
  tailwindcss: 'tailwind css',
  tailwind: 'tailwind css',
  html5: 'html',
  css3: 'css',
  git: 'git',
  github: 'github',
  python3: 'python',
  cplusplus: 'c++',
  cpp: 'c++',
};

export function normalizeSkill(skill) {
  if (!skill || typeof skill !== 'string') return '';
  const cleaned = skill.trim().toLowerCase().replace(/\s+/g, ' ');
  return SKILL_ALIASES[cleaned] || cleaned;
}

export function calculateSkillMatch(candidateSkills = [], requiredSkills = []) {
  const validRequired = Array.isArray(requiredSkills)
    ? requiredSkills.filter((s) => typeof s === 'string' && s.trim().length > 0)
    : [];
  const validCandidate = Array.isArray(candidateSkills)
    ? candidateSkills.filter((s) => typeof s === 'string' && s.trim().length > 0)
    : [];

  if (validRequired.length === 0 || validCandidate.length === 0) {
    return {
      available: false,
      percentage: null,
      matchedCount: 0,
      totalRequired: validRequired.length,
      matchedSkills: [],
      missingSkills: validRequired,
      reason:
        validRequired.length === 0
          ? 'This listing has no required skills listed.'
          : 'Add skills to your profile to calculate skill compatibility.',
    };
  }

  const candidateSet = new Set(validCandidate.map(normalizeSkill));
  const matchedSkills = [];
  const missingSkills = [];

  for (const reqSkill of validRequired) {
    if (candidateSet.has(normalizeSkill(reqSkill))) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  const percentage = Math.round((matchedSkills.length / validRequired.length) * 100);

  return {
    available: true,
    percentage,
    matchedCount: matchedSkills.length,
    totalRequired: validRequired.length,
    matchedSkills,
    missingSkills,
    reason: null,
  };
}

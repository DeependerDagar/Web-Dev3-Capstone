/**
 * Checklist-based Career Readiness Meter.
 * Computes transparent profile completion percentage and actionable missing items.
 */
export function calculateCareerReadiness(user, profile) {
  const sections = [
    {
      key: 'personalDetails',
      label: 'Personal Details & Headline',
      weight: 15,
      completed: Boolean(
        user?.name?.trim() &&
          profile?.headline?.trim() &&
          (profile?.personalDetails?.city?.trim() || profile?.personalDetails?.phone?.trim())
      ),
      suggestion: 'Add your career headline, city, and phone number.',
      actionPath: '/candidate/profile/edit',
    },
    {
      key: 'education',
      label: 'Education Background',
      weight: 20,
      completed: Array.isArray(profile?.education) && profile.education.length > 0,
      suggestion: 'Add at least one degree, college, or academic qualification.',
      actionPath: '/candidate/profile/edit',
    },
    {
      key: 'skills',
      label: 'Technical & Core Skills',
      weight: 20,
      completed: Array.isArray(profile?.skills) && profile.skills.length >= 3,
      suggestion: 'Add at least 3 skills so recruiters and skill matching can evaluate fit.',
      actionPath: '/candidate/profile/edit',
    },
    {
      key: 'experience',
      label: 'Experience / Projects / Internships',
      weight: 15,
      completed: Array.isArray(profile?.experience) && profile.experience.length > 0,
      suggestion: 'Add an internship, part-time role, or key academic project experience.',
      actionPath: '/candidate/profile/edit',
    },
    {
      key: 'resume',
      label: 'PDF Resume Upload',
      weight: 20,
      completed: Boolean(profile?.resumePath && profile.resumePath.trim().length > 0),
      suggestion: 'Upload a PDF resume so you can apply to opportunities in one click.',
      actionPath: '/candidate/resume',
    },
    {
      key: 'links',
      label: 'Portfolio / GitHub / LinkedIn',
      weight: 10,
      completed: Boolean(
        profile?.portfolioUrl?.trim() ||
          profile?.githubUrl?.trim() ||
          profile?.linkedinUrl?.trim()
      ),
      suggestion: 'Add at least one link (GitHub, LinkedIn, or portfolio website).',
      actionPath: '/candidate/profile/edit',
    },
  ];

  const percentage = sections.reduce((sum, sec) => sum + (sec.completed ? sec.weight : 0), 0);
  const completedSections = sections.filter((s) => s.completed);
  const missingSections = sections.filter((s) => !s.completed);

  return {
    percentage,
    completedCount: completedSections.length,
    totalCount: sections.length,
    sections,
    completedSections,
    missingSections,
  };
}

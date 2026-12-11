import type { ResumeLanguage } from "@/types/resume";

export interface EditorLabels {
  fullName: string;
  headline: string;
  professionalSummary: string;
  summaryTip: string;
  experience: string;
  jobTitle: string;
  company: string;
  startDate: string;
  endDate: string;
  currentRole: string;
  addBullet: string;
  education: string;
  institution: string;
  degree: string;
  graduation: string;
  addEducation: string;
  skills: string;
  skillsFormat: string;
  edit: string;
  livePreview: string;
  editorTab: string;
  previewTab: string;
  analysisTab: string;
  atsTab: string;
  applyAll: string;
  compare: string;
  save: string;
  exportPdf: string;
  match: string;
  applyImprovements: string;
  applyAtsFixes: string;
  enhancing: string;
  optimizing: string;
  matchScore: string;
  matchingSkills: string;
  missingSkills: string;
  noSkillMatches: string;
  allSkillsCovered: string;
  improvementSuggestions: string;
  improvementsHint: string;
  atsFeedback: string;
  missingAtsKeywords: string;
  atsHint: string;
  atsPreviewNote: string;
  exportOptions: string;
  exportDescription: string;
  resumeNotFound: string;
  backToDashboard: string;
}

const LABELS: Record<ResumeLanguage, EditorLabels> = {
  en: {
    fullName: "Full Name",
    headline: "Headline",
    professionalSummary: "Professional Summary",
    summaryTip: "Tip: Lead with role-relevant technologies and measurable impact.",
    experience: "Experience",
    jobTitle: "Job Title",
    company: "Company",
    startDate: "Start Date",
    endDate: "End Date",
    currentRole: "Present",
    addBullet: "Add Bullet",
    education: "Education",
    institution: "Institution",
    degree: "Degree",
    graduation: "Graduation",
    addEducation: "Add Education",
    skills: "Skills",
    skillsFormat: "Format: Category: skill1, skill2, skill3",
    edit: "Edit",
    livePreview: "Live Preview",
    editorTab: "Editor",
    previewTab: "Preview",
    analysisTab: "Match Analysis",
    atsTab: "ATS Preview",
    applyAll: "Apply All Improvements",
    compare: "Compare",
    save: "Save",
    exportPdf: "Export PDF",
    match: "Match",
    applyImprovements: "Apply Improvements",
    applyAtsFixes: "Apply ATS Fixes",
    enhancing: "Enhancing...",
    optimizing: "Optimizing...",
    matchScore: "Match Score",
    matchingSkills: "Matching Skills",
    missingSkills: "Missing Skills",
    noSkillMatches: "No direct skill matches found",
    allSkillsCovered: "All required skills covered",
    improvementSuggestions: "Improvement Suggestions",
    improvementsHint:
      "Strengthens bullets, surfaces missing skills, and improves role alignment.",
    atsFeedback: "ATS Optimization Feedback",
    missingAtsKeywords: "Missing ATS Keywords",
    atsHint:
      "Weaves missing keywords into headline, summary, skills, and bullets for better ATS parsing.",
    atsPreviewNote:
      "ATS Preview shows how parsing systems read your resume — single column, standard headings, no graphics or complex formatting.",
    exportOptions: "Export Options",
    exportDescription: "Download your optimized resume in multiple formats.",
    resumeNotFound: "Resume not found",
    backToDashboard: "Back to Dashboard",
  },
  pt: {
    fullName: "Nome Completo",
    headline: "Título Profissional",
    professionalSummary: "Resumo Profissional",
    summaryTip:
      "Dica: Destaque tecnologias relevantes para a vaga e impacto mensurável.",
    experience: "Experiência",
    jobTitle: "Cargo",
    company: "Empresa",
    startDate: "Data de Início",
    endDate: "Data de Término",
    currentRole: "Atual",
    addBullet: "Adicionar Item",
    education: "Formação Acadêmica",
    institution: "Instituição",
    degree: "Curso / Grau",
    graduation: "Conclusão",
    addEducation: "Adicionar Formação",
    skills: "Habilidades",
    skillsFormat: "Formato: Categoria: skill1, skill2, skill3",
    edit: "Editar",
    livePreview: "Pré-visualização",
    editorTab: "Editor",
    previewTab: "Visualização",
    analysisTab: "Análise de Match",
    atsTab: "Prévia ATS",
    applyAll: "Aplicar Todas as Melhorias",
    compare: "Comparar",
    save: "Salvar",
    exportPdf: "Exportar PDF",
    match: "Match",
    applyImprovements: "Aplicar Melhorias",
    applyAtsFixes: "Aplicar Correções ATS",
    enhancing: "Aplicando...",
    optimizing: "Otimizando...",
    matchScore: "Pontuação de Match",
    matchingSkills: "Habilidades Correspondentes",
    missingSkills: "Habilidades Faltantes",
    noSkillMatches: "Nenhuma habilidade correspondente encontrada",
    allSkillsCovered: "Todas as habilidades obrigatórias cobertas",
    improvementSuggestions: "Sugestões de Melhoria",
    improvementsHint:
      "Fortalece bullets, destaca habilidades faltantes e melhora o alinhamento com a vaga.",
    atsFeedback: "Feedback de Otimização ATS",
    missingAtsKeywords: "Palavras-chave ATS Faltantes",
    atsHint:
      "Integra palavras-chave faltantes no título, resumo, habilidades e bullets para melhor parsing ATS.",
    atsPreviewNote:
      "A Prévia ATS mostra como sistemas de parsing leem seu currículo — coluna única, títulos padrão, sem gráficos ou formatação complexa.",
    exportOptions: "Opções de Exportação",
    exportDescription: "Baixe seu currículo otimizado em vários formatos.",
    resumeNotFound: "Currículo não encontrado",
    backToDashboard: "Voltar ao Painel",
  },
};

export function getEditorLabels(language: ResumeLanguage = "en"): EditorLabels {
  return LABELS[language];
}

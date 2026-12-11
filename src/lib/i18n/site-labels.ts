import type { ResumeLanguage } from "@/types/resume";

export type SiteLocale = ResumeLanguage;

export interface SiteLabels {
  nav: {
    dashboard: string;
    generate: string;
    history: string;
    signIn: string;
    signOut: string;
    getStarted: string;
    newResume: string;
    createAccount: string;
  };
  auth: {
    loginTitle: string;
    loginDescription: string;
    registerTitle: string;
    registerDescription: string;
    name: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    confirmPassword: string;
    confirmPasswordPlaceholder: string;
    signIn: string;
    signingIn: string;
    createAccount: string;
    creatingAccount: string;
    haveAccount: string;
    noAccount: string;
    passwordMismatch: string;
    genericError: string;
  };
  landing: {
    badge: string;
    heroTitle: string;
    heroHighlight: string;
    heroDescription: string;
    generateCta: string;
    dashboardCta: string;
    stats: { value: string; label: string }[];
    featuresTitle: string;
    featuresSubtitle: string;
    features: { title: string; description: string }[];
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    steps: string[];
    before: string;
    beforeExample: string;
    after: string;
    afterExample: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaButton: string;
    footer: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    newResume: string;
    totalResumes: string;
    avgMatchScore: string;
    applicationsReady: string;
    recentResumes: string;
    recentDescription: string;
    loading: string;
    noResumes: string;
    createFirst: string;
    match: string;
    quickActions: string;
    generateNew: string;
    viewHistory: string;
  };
  history: {
    title: string;
    subtitle: string;
    savedResumes: string;
    savedCount: string;
    savedCountPlural: string;
    noSaved: string;
    generateResume: string;
    deleteConfirm: string;
  };
  generate: {
    title: string;
    subtitle: string;
    steps: string[];
    back: string;
    profileTitle: string;
    profileDescription: string;
    profileUrl: string;
    profileUrlHint: string;
    profileContent: string;
    profileContentPlaceholder: string;
    uploadResume: string;
    parsingProfile: string;
    continueToJob: string;
    profileRequired: string;
    jobTitle: string;
    jobDescription: string;
    jobPlaceholder: string;
    profileExtracted: string;
    years: string;
    analyzing: string;
    analyzeContinue: string;
    analyzeFailed: string;
    preferencesTitle: string;
    preferencesDescription: string;
    jobAnalysisSummary: string;
    requiredSkills: string;
    language: string;
    english: string;
    portuguese: string;
    template: string;
    templates: Record<string, string>;
    roleFocus: string;
    roleFocusAuto: string;
    reviewGenerate: string;
    generateTitle: string;
    generateDescription: string;
    readyToGenerate: string;
    profileLabel: string;
    targetLabel: string;
    languageLabel: string;
    templateLabel: string;
    generating: string;
    generateButton: string;
    parseFailed: string;
    generateFailed: string;
  };
}

const LABELS: Record<SiteLocale, SiteLabels> = {
  en: {
    nav: {
      dashboard: "Dashboard",
      generate: "Generate",
      history: "History",
      signIn: "Sign In",
      signOut: "Sign Out",
      getStarted: "Get Started",
      newResume: "New Resume",
      createAccount: "Create Account",
    },
    auth: {
      loginTitle: "Sign in to ResumeForge",
      loginDescription: "Access your resumes, match scores, and exports.",
      registerTitle: "Create your account",
      registerDescription: "Start generating ATS-optimized resumes in minutes.",
      name: "Name",
      namePlaceholder: "Your name",
      email: "Email",
      emailPlaceholder: "you@example.com",
      password: "Password",
      passwordPlaceholder: "At least 8 characters",
      confirmPassword: "Confirm Password",
      confirmPasswordPlaceholder: "Repeat your password",
      signIn: "Sign In",
      signingIn: "Signing in...",
      createAccount: "Create Account",
      creatingAccount: "Creating account...",
      haveAccount: "Already have an account?",
      noAccount: "Don't have an account?",
      passwordMismatch: "Passwords do not match.",
      genericError: "Something went wrong. Please try again.",
    },
    landing: {
      badge: "Built for Technology Professionals",
      heroTitle: "ATS-Optimized Resumes",
      heroHighlight: "Tailored to Every Job",
      heroDescription:
        "Transform your professional profile into a highly customized, recruiter-ready resume optimized for the exact role you are targeting. No fabricated experience — only smarter presentation of your real achievements.",
      generateCta: "Generate My Resume",
      dashboardCta: "View Dashboard",
      stats: [
        { value: "85%+", label: "Average Match Score" },
        { value: "100%", label: "ATS-Compatible Output" },
        { value: "0", label: "Fabricated Experience" },
        { value: "3", label: "Export Formats" },
      ],
      featuresTitle: "Everything You Need to Land Interviews",
      featuresSubtitle:
        "A combination of senior recruiter expertise, ATS optimization, and technology hiring best practices.",
      features: [
        {
          title: "Profile Import",
          description:
            "Paste your career profile or upload an existing resume (PDF/DOCX) to extract experience and skills.",
        },
        {
          title: "Job-Tailored Optimization",
          description:
            "Deep analysis of job descriptions to prioritize relevant skills and keywords.",
        },
        {
          title: "ATS-Friendly Format",
          description:
            "Clean, parseable structure optimized for Applicant Tracking Systems.",
        },
        {
          title: "Match Score Analysis",
          description:
            "See your match percentage, missing skills, and improvement suggestions.",
        },
        {
          title: "Honest Optimization",
          description:
            "Never fabricates experience — only reorganizes and rewrites what you actually have.",
        },
        {
          title: "Export Ready",
          description: "Download as PDF, DOCX, or structured JSON in seconds.",
        },
      ],
      howItWorksTitle: "How It Works",
      howItWorksSubtitle: "Four simple steps from profile to interview-ready resume.",
      steps: [
        "Paste your profile content or upload your resume",
        "Add the target job description",
        "AI analyzes both and generates an optimized resume",
        "Review match score, edit, compare, and export",
      ],
      before: "Before",
      beforeExample: '"Worked on APIs in Python."',
      after: "After — Impact-Oriented",
      afterExample:
        '"Developed and maintained REST APIs using Python and Django, improving integration performance and reducing processing time by 40%."',
      ctaTitle: "Ready to Optimize Your Resume?",
      ctaSubtitle:
        "Start with your profile and a job description. Get a tailored, ATS-friendly resume in minutes.",
      ctaButton: "Get Started Free",
      footer:
        "ResumeForge — ATS-Optimized Resume Generator for Technology Professionals",
    },
    dashboard: {
      title: "Dashboard",
      subtitle: "Manage your optimized resumes and track match scores.",
      newResume: "New Resume",
      totalResumes: "Total Resumes",
      avgMatchScore: "Avg Match Score",
      applicationsReady: "Applications Ready",
      recentResumes: "Recent Resumes",
      recentDescription: "Your recently generated, job-tailored resumes",
      loading: "Loading...",
      noResumes: "No resumes yet",
      createFirst: "Create your first resume",
      match: "match",
      quickActions: "Quick Actions",
      generateNew: "Generate New Resume",
      viewHistory: "View All History",
    },
    history: {
      title: "Resume History",
      subtitle: "All previously generated resumes for your job applications.",
      savedResumes: "Saved Resumes",
      savedCount: "resume saved",
      savedCountPlural: "resumes saved",
      noSaved: "No saved resumes yet",
      generateResume: "Generate Resume",
      deleteConfirm: "Delete this resume?",
    },
    generate: {
      title: "Generate Resume",
      subtitle:
        "Import your profile, analyze the job, and get an ATS-optimized resume.",
      steps: ["Profile Import", "Job Description", "Preferences", "Generate"],
      back: "Back",
      profileTitle: "Profile Import",
      profileDescription:
        "Paste your career profile content or upload an existing resume (PDF/DOCX). Copy from LinkedIn, your CV, or any professional summary.",
      profileUrl: "Profile URL (Optional)",
      profileUrlHint:
        "Stored on your resume for reference only — not fetched automatically.",
      profileContent: "Profile Content",
      profileContentPlaceholder:
        "Paste your About section, experience, skills, education, and certifications...",
      uploadResume: "Or Upload Existing Resume",
      parsingProfile: "Parsing Profile...",
      continueToJob: "Continue to Job Description",
      profileRequired: "Paste your profile content or upload a resume.",
      jobTitle: "Target Job Description",
      jobDescription:
        "Paste the full job posting. We will extract required skills, ATS keywords, and seniority expectations.",
      jobPlaceholder: "Paste the complete job description here...",
      profileExtracted: "Profile extracted:",
      years: "years",
      analyzing: "Analyzing...",
      analyzeContinue: "Analyze & Continue",
      analyzeFailed: "Failed to analyze job",
      preferencesTitle: "Resume Preferences",
      preferencesDescription:
        "Customize language, template, and role focus. The selected language applies to the entire resume — no mixing of English and Portuguese.",
      jobAnalysisSummary: "Job Analysis Summary",
      requiredSkills: "Required Skills",
      language: "Language",
      english: "English",
      portuguese: "Portuguese",
      template: "Template",
      templates: {
        classic: "Classic",
        modern: "Modern",
        minimal: "Minimal",
        technical: "Technical",
      },
      roleFocus: "Target Role Focus (Optional)",
      roleFocusAuto: "Auto-detect from job description",
      reviewGenerate: "Review & Generate",
      generateTitle: "Generate Optimized Resume",
      generateDescription:
        "AI will build a complete, role-tailored resume in your selected language, filling standard sections from your documented experience.",
      readyToGenerate: "Ready to generate",
      profileLabel: "Profile",
      targetLabel: "Target",
      languageLabel: "Language",
      templateLabel: "Template",
      generating: "Generating Resume...",
      generateButton: "Generate Resume",
      parseFailed: "Failed to parse profile",
      generateFailed: "Failed to generate resume",
    },
  },
  pt: {
    nav: {
      dashboard: "Painel",
      generate: "Gerar",
      history: "Histórico",
      signIn: "Entrar",
      signOut: "Sair",
      getStarted: "Começar",
      newResume: "Novo Currículo",
      createAccount: "Criar Conta",
    },
    auth: {
      loginTitle: "Entrar no ResumeForge",
      loginDescription: "Acesse seus currículos, scores de match e exportações.",
      registerTitle: "Crie sua conta",
      registerDescription:
        "Comece a gerar currículos otimizados para ATS em minutos.",
      name: "Nome",
      namePlaceholder: "Seu nome",
      email: "E-mail",
      emailPlaceholder: "voce@exemplo.com",
      password: "Senha",
      passwordPlaceholder: "Mínimo de 8 caracteres",
      confirmPassword: "Confirmar Senha",
      confirmPasswordPlaceholder: "Repita sua senha",
      signIn: "Entrar",
      signingIn: "Entrando...",
      createAccount: "Criar Conta",
      creatingAccount: "Criando conta...",
      haveAccount: "Já tem uma conta?",
      noAccount: "Não tem uma conta?",
      passwordMismatch: "As senhas não coincidem.",
      genericError: "Algo deu errado. Tente novamente.",
    },
    landing: {
      badge: "Feito para Profissionais de Tecnologia",
      heroTitle: "Currículos Otimizados para ATS",
      heroHighlight: "Personalizados para Cada Vaga",
      heroDescription:
        "Transforme seu perfil profissional em um currículo personalizado e pronto para recrutadores, otimizado para a vaga exata que você está buscando. Sem experiência inventada — apenas uma apresentação mais inteligente das suas conquistas reais.",
      generateCta: "Gerar Meu Currículo",
      dashboardCta: "Ver Painel",
      stats: [
        { value: "85%+", label: "Pontuação Média de Match" },
        { value: "100%", label: "Saída Compatível com ATS" },
        { value: "0", label: "Experiência Inventada" },
        { value: "3", label: "Formatos de Exportação" },
      ],
      featuresTitle: "Tudo que Você Precisa para Conseguir Entrevistas",
      featuresSubtitle:
        "Uma combinação de expertise de recrutadores seniores, otimização ATS e melhores práticas de contratação em tecnologia.",
      features: [
        {
          title: "Importação de Perfil",
          description:
            "Cole seu perfil profissional ou envie um currículo existente (PDF/DOCX) para extrair experiência e habilidades.",
        },
        {
          title: "Otimização por Vaga",
          description:
            "Análise profunda de descrições de vagas para priorizar habilidades e palavras-chave relevantes.",
        },
        {
          title: "Formato Compatível com ATS",
          description:
            "Estrutura limpa e parseável, otimizada para Sistemas de Rastreamento de Candidatos.",
        },
        {
          title: "Análise de Match",
          description:
            "Veja sua porcentagem de match, habilidades faltantes e sugestões de melhoria.",
        },
        {
          title: "Otimização Honesta",
          description:
            "Nunca inventa experiência — apenas reorganiza e reescreve o que você realmente tem.",
        },
        {
          title: "Pronto para Exportar",
          description: "Baixe em PDF, DOCX ou JSON estruturado em segundos.",
        },
      ],
      howItWorksTitle: "Como Funciona",
      howItWorksSubtitle:
        "Quatro passos simples do perfil ao currículo pronto para entrevista.",
      steps: [
        "Cole o conteúdo do seu perfil ou envie seu currículo",
        "Adicione a descrição da vaga",
        "A IA analisa ambos e gera um currículo otimizado",
        "Revise o match, edite, compare e exporte",
      ],
      before: "Antes",
      beforeExample: '"Trabalhei com APIs em Python."',
      after: "Depois — Orientado a Impacto",
      afterExample:
        '"Desenvolveu e manteve APIs REST usando Python e Django, melhorando a performance de integração e reduzindo o tempo de processamento em 40%."',
      ctaTitle: "Pronto para Otimizar Seu Currículo?",
      ctaSubtitle:
        "Comece com seu perfil e uma descrição de vaga. Obtenha um currículo personalizado e compatível com ATS em minutos.",
      ctaButton: "Começar Grátis",
      footer:
        "ResumeForge — Gerador de Currículos Otimizados para ATS para Profissionais de Tecnologia",
    },
    dashboard: {
      title: "Painel",
      subtitle: "Gerencie seus currículos otimizados e acompanhe as pontuações de match.",
      newResume: "Novo Currículo",
      totalResumes: "Total de Currículos",
      avgMatchScore: "Match Médio",
      applicationsReady: "Candidaturas Prontas",
      recentResumes: "Currículos Recentes",
      recentDescription: "Seus currículos gerados recentemente e personalizados por vaga",
      loading: "Carregando...",
      noResumes: "Nenhum currículo ainda",
      createFirst: "Crie seu primeiro currículo",
      match: "match",
      quickActions: "Ações Rápidas",
      generateNew: "Gerar Novo Currículo",
      viewHistory: "Ver Todo o Histórico",
    },
    history: {
      title: "Histórico de Currículos",
      subtitle: "Todos os currículos gerados anteriormente para suas candidaturas.",
      savedResumes: "Currículos Salvos",
      savedCount: "currículo salvo",
      savedCountPlural: "currículos salvos",
      noSaved: "Nenhum currículo salvo ainda",
      generateResume: "Gerar Currículo",
      deleteConfirm: "Excluir este currículo?",
    },
    generate: {
      title: "Gerar Currículo",
      subtitle:
        "Importe seu perfil, analise a vaga e obtenha um currículo otimizado para ATS.",
      steps: ["Importar Perfil", "Descrição da Vaga", "Preferências", "Gerar"],
      back: "Voltar",
      profileTitle: "Importação de Perfil",
      profileDescription:
        "Cole o conteúdo do seu perfil profissional ou envie um currículo existente (PDF/DOCX). Copie do LinkedIn, seu CV ou qualquer resumo profissional.",
      profileUrl: "URL do Perfil (Opcional)",
      profileUrlHint:
        "Armazenado no currículo apenas para referência — não é buscado automaticamente.",
      profileContent: "Conteúdo do Perfil",
      profileContentPlaceholder:
        "Cole sua seção Sobre, experiência, habilidades, educação e certificações...",
      uploadResume: "Ou Envie um Currículo Existente",
      parsingProfile: "Analisando Perfil...",
      continueToJob: "Continuar para Descrição da Vaga",
      profileRequired: "Cole o conteúdo do perfil ou envie um currículo.",
      jobTitle: "Descrição da Vaga",
      jobDescription:
        "Cole a vaga completa. Extrairemos habilidades obrigatórias, palavras-chave ATS e expectativa de senioridade.",
      jobPlaceholder: "Cole a descrição completa da vaga aqui...",
      profileExtracted: "Perfil extraído:",
      years: "anos",
      analyzing: "Analisando...",
      analyzeContinue: "Analisar e Continuar",
      analyzeFailed: "Falha ao analisar a vaga",
      preferencesTitle: "Preferências do Currículo",
      preferencesDescription:
        "Personalize idioma, template e foco da vaga. O idioma selecionado se aplica a todo o currículo — sem misturar inglês e português.",
      jobAnalysisSummary: "Resumo da Análise da Vaga",
      requiredSkills: "Habilidades Obrigatórias",
      language: "Idioma",
      english: "Inglês",
      portuguese: "Português",
      template: "Template",
      templates: {
        classic: "Clássico",
        modern: "Moderno",
        minimal: "Minimalista",
        technical: "Técnico",
      },
      roleFocus: "Foco da Vaga (Opcional)",
      roleFocusAuto: "Detectar automaticamente pela descrição da vaga",
      reviewGenerate: "Revisar e Gerar",
      generateTitle: "Gerar Currículo Otimizado",
      generateDescription:
        "A IA construirá um currículo completo e personalizado para a vaga no idioma selecionado, preenchendo seções padrão com sua experiência documentada.",
      readyToGenerate: "Pronto para gerar",
      profileLabel: "Perfil",
      targetLabel: "Vaga",
      languageLabel: "Idioma",
      templateLabel: "Template",
      generating: "Gerando Currículo...",
      generateButton: "Gerar Currículo",
      parseFailed: "Falha ao analisar o perfil",
      generateFailed: "Falha ao gerar o currículo",
    },
  },
};

export function getSiteLabels(locale: SiteLocale = "en"): SiteLabels {
  return LABELS[locale];
}

<div align="center">

# 📄 Curriculum Generator

**Gerador de currículos com IA: importe seu perfil, cole a vaga e receba um currículo adaptado, com análise de compatibilidade e exportação em PDF ou Word.**

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-Llama_3.3_70B-F55036?style=flat-square)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)

</div>

---

## ✨ Funcionalidades

- 📥 **Importa seu perfil** de um PDF do LinkedIn ou de um currículo existente (PDF/DOCX).
- 🎯 **Analisa a vaga**: requisitos, palavras-chave e foco do cargo.
- 🤖 **Gera um currículo adaptado** à vaga com Llama 3.3 70B (via Groq, API compatível com OpenAI).
- 📊 **Análise de compatibilidade** entre seu perfil e a vaga, com pontos fortes e lacunas.
- 🔍 **Comparação lado a lado** entre o currículo original e o gerado.
- ✏️ **Editor** com seletor de período de experiência e melhoria por IA de trechos.
- 🎨 **4 templates**: classic, modern, minimal e technical.
- 🌎 **Português e inglês**, na interface e no currículo.
- 📤 **Exporta em PDF e DOCX**.
- 🔐 **Contas e histórico**: login com senha (bcrypt) e sessões guardadas no banco.

## 🚀 Rodando

```bash
npm install                 # também roda prisma generate
cp .env.example .env        # coloque sua GROQ_API_KEY (grátis em console.groq.com)
npx prisma migrate dev      # cria o banco SQLite
npm run dev                 # http://localhost:3000
```

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Caminho do SQLite (padrão `file:./dev.db`) |
| `GROQ_API_KEY` | Chave da Groq. Sem ela, a geração por IA fica desativada |
| `GROQ_MODEL` | Modelo (padrão `llama-3.3-70b-versatile`) |

## 🗂️ Estrutura

```
src/app/            páginas (dashboard, generate, history, resume/[id], compare) e rotas de API
src/app/api/        auth, job/analyze, profile/parse, resume (generate, enhance, export)
src/lib/ai/         cliente, prompts, normalização e truncamento de contexto
src/lib/services/   parser de arquivos, análise de vaga, match, geração e exportação
src/lib/i18n/       textos PT/EN
prisma/             schema (User, Session, Resume) e migrations
```

---

<div align="center">Feito por <a href="https://guilhermemiserski.github.io/">Guilherme Miserski</a></div>

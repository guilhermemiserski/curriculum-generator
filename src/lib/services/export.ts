import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from "docx";
import { jsPDF } from "jspdf";
import type { GeneratedResume, ResumeLanguage } from "@/types/resume";
import { getResumeLabels } from "@/lib/i18n/resume-labels";

function addSectionTitle(doc: jsPDF, title: string, y: number): number {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(title.toUpperCase(), 14, y);
  doc.setDrawColor(200, 200, 200);
  doc.line(14, y + 2, 196, y + 2);
  return y + 8;
}

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number = 10,
): number {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * (fontSize * 0.45);
}

export function generatePDF(
  resume: GeneratedResume,
  language: ResumeLanguage = "en",
): Uint8Array {
  const labels = getResumeLabels(language);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(resume.fullName, 14, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text(resume.headline, 14, y);
  y += 6;

  const contactParts = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedIn,
    resume.contact.github,
  ].filter(Boolean);
  doc.setFontSize(9);
  doc.text(contactParts.join("  |  "), 14, y);
  y += 10;
  doc.setTextColor(0, 0, 0);

  y = addSectionTitle(doc, labels.professionalSummary, y);
  y = addWrappedText(doc, resume.professionalSummary, 14, y, 182) + 6;

  y = addSectionTitle(doc, labels.experience, y);
  for (const exp of resume.experience) {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(`${exp.title} — ${exp.company}`, 14, y);
    y += 5;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`${exp.period}${exp.location ? ` | ${exp.location}` : ""}`, 14, y);
    y += 5;
    doc.setTextColor(0, 0, 0);
    for (const bullet of exp.bullets) {
      y = addWrappedText(doc, `• ${bullet}`, 16, y, 178, 9) + 2;
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    }
    if (exp.technologies.length > 0) {
      y = addWrappedText(
        doc,
        `${labels.technologies}: ${exp.technologies.join(", ")}`,
        16,
        y,
        178,
        8,
      ) + 4;
    }
    y += 2;
  }

  y = addSectionTitle(doc, labels.skills, y);
  for (const cat of resume.skills) {
    y = addWrappedText(
      doc,
      `${cat.category}: ${cat.skills.join(", ")}`,
      14,
      y,
      182,
      9,
    ) + 3;
  }

  if (resume.education.length > 0) {
    y += 4;
    y = addSectionTitle(doc, labels.education, y);
    for (const edu of resume.education) {
      y = addWrappedText(
        doc,
        `${edu.degree} — ${edu.institution}${edu.period ? ` (${edu.period})` : ""}`,
        14,
        y,
        182,
        9,
      ) + 3;
    }
  }

  if (resume.certifications.length > 0) {
    y += 4;
    y = addSectionTitle(doc, labels.certifications, y);
    for (const cert of resume.certifications) {
      y = addWrappedText(
        doc,
        `${cert.name} — ${cert.issuer}${cert.date ? ` (${cert.date})` : ""}`,
        14,
        y,
        182,
        9,
      ) + 3;
    }
  }

  return doc.output("arraybuffer") as unknown as Uint8Array;
}

export async function generateDOCX(
  resume: GeneratedResume,
  language: ResumeLanguage = "en",
): Promise<Buffer> {
  const labels = getResumeLabels(language);
  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: resume.fullName, bold: true, size: 32 }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: resume.headline, size: 22, color: "555555" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: [
            resume.contact.email,
            resume.contact.phone,
            resume.contact.location,
          ]
            .filter(Boolean)
            .join(" | "),
          size: 18,
        }),
      ],
    }),
    new Paragraph({ text: "" }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [new TextRun({ text: labels.professionalSummary.toUpperCase(), bold: true })],
    }),
    new Paragraph({ children: [new TextRun(resume.professionalSummary)] }),
  ];

  children.push(
    new Paragraph({ text: "" }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [new TextRun({ text: labels.experience.toUpperCase(), bold: true })],
    }),
  );

  for (const exp of resume.experience) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${exp.title} — ${exp.company}`, bold: true }),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `${exp.period}${exp.location ? ` | ${exp.location}` : ""}`,
            italics: true,
            color: "666666",
          }),
        ],
      }),
    );
    for (const bullet of exp.bullets) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `• ${bullet}` })],
          indent: { left: 360 },
        }),
      );
    }
    if (exp.technologies.length > 0) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${labels.technologies}: ${exp.technologies.join(", ")}`,
              size: 18,
              color: "555555",
            }),
          ],
        }),
      );
    }
  }

  children.push(
    new Paragraph({ text: "" }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [new TextRun({ text: labels.skills.toUpperCase(), bold: true })],
    }),
  );

  for (const cat of resume.skills) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${cat.category}: `, bold: true }),
          new TextRun(cat.skills.join(", ")),
        ],
      }),
    );
  }

  if (resume.education.length > 0) {
    children.push(
      new Paragraph({ text: "" }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: labels.education.toUpperCase(), bold: true })],
      }),
    );
    for (const edu of resume.education) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${edu.degree} — ${edu.institution}${edu.period ? ` (${edu.period})` : ""}`,
            }),
          ],
        }),
      );
    }
  }

  const document = new Document({
    sections: [{ children }],
  });

  return Packer.toBuffer(document);
}

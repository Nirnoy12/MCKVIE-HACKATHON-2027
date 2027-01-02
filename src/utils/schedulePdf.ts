import { ScheduleItem } from '../types';

/** Escape PDF literal string characters and normalise typographic symbols for WinAnsi fonts. */
const pdfText = (value: string): string =>
  value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

/** Build a lightweight single-page PDF 1.4 document (no external dependencies). */
const buildPdf = (lines: string[]): Blob => {
  const content = lines.join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];

  objects.forEach((body, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
};

/** Export the complete 13 March schedule as a downloadable PDF. */
export const downloadSchedulePdf = (items: ScheduleItem[]): void => {
  const cmds: string[] = [
    // Orange header band
    '0.90 0.38 0.02 rg',
    '0 814 595.28 28 re f',
    // Title block
    '0.06 0.09 0.16 rg',
    'BT /F2 22 Tf 48 770 Td (MCKVIE HACKATHON 2K27) Tj ET',
    '0.90 0.38 0.02 rg',
    'BT /F2 13 Tf 48 746 Td (MAIN HACKATHON DAY - 13 MARCH) Tj ET',
    '0.28 0.33 0.41 rg',
    'BT /F1 10 Tf 48 726 Td (Venue: MCKV Institute of Engineering, Liluah) Tj ET',
    'BT /F1 9 Tf 48 711 Td (Room numbers have been omitted.) Tj ET',
    '0.89 0.90 0.93 RG 1 w',
    '48 698 m 547.28 698 l S',
  ];

  let y = 672;
  items.forEach((item) => {
    const time = item.time ?? '';
    const title = pdfText(item.title);
    const category = pdfText(item.category.toUpperCase());
    const description = pdfText(item.description);

    cmds.push(
      '0.15 0.39 0.92 rg',
      `BT /F2 11 Tf 48 ${y} Td (${pdfText(time)}) Tj ET`,
      '0.06 0.09 0.16 rg',
      `BT /F2 11 Tf 148 ${y} Td (${title}) Tj ET`,
      '0.90 0.38 0.02 rg',
      `BT /F1 8 Tf 490 ${y} Td (${category}) Tj ET`,
      '0.28 0.33 0.41 rg',
      `BT /F1 9.5 Tf 148 ${y - 16} Td (${description}) Tj ET`,
      '0.92 0.93 0.95 RG 0.6 w',
      `48 ${y - 30} m 547.28 ${y - 30} l S`
    );
    y -= 58;
  });

  cmds.push(
    '0.45 0.50 0.58 rg',
    'BT /F1 8 Tf 48 54 Td (MCKVIE Hackathon 2K27 - Official Event Schedule) Tj ET'
  );

  const url = URL.createObjectURL(buildPdf(cmds));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'MCKVIE_Hackathon_2027_Schedule.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

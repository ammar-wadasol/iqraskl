import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatDate } from "./format";
import { SCHOOL } from "./school";
import { ordinal } from "./result-format";
import {
  PDF_PAGE,
  PDF_COLORS,
  drawText,
  drawRightText,
  loadSchoolLogoBytes,
} from "./pdf-brand";

const ink = PDF_COLORS.ink;
const muted = PDF_COLORS.muted;
const line = PDF_COLORS.line;
const navy = rgb(0.05, 0.15, 0.4);

function drawBox(page, x, yBottom, width, height, thickness = 1) {
  page.drawRectangle({
    x,
    y: yBottom,
    width,
    height,
    borderColor: ink,
    borderWidth: thickness,
  });
}

function drawHLine(page, x1, x2, y, thickness = 0.6) {
  page.drawLine({
    start: { x: x1, y },
    end: { x: x2, y },
    thickness,
    color: line,
  });
}

function drawVLine(page, x, y1, y2, thickness = 0.6) {
  page.drawLine({
    start: { x, y: y1 },
    end: { x, y: y2 },
    thickness,
    color: line,
  });
}

async function drawCertificatePage(pdf, fonts, data) {
  const { exam, row, classSize } = data;
  const { width, height } = PDF_PAGE;
  const page = pdf.addPage([width, height]);
  const { font, fontBold } = fonts;

  const outer = 18;
  drawBox(page, outer, outer, width - outer * 2, height - outer * 2, 1.4);
  drawBox(page, outer + 4, outer + 4, width - (outer + 4) * 2, height - (outer + 4) * 2, 0.6);

  // Extra horizontal inset so content sits clear of the double border.
  const sidePad = 36;
  const contentLeft = outer + sidePad;
  const contentRight = width - outer - sidePad;
  const contentWidth = contentRight - contentLeft;
  let y = height - outer - 28;

  const logoBytes = loadSchoolLogoBytes();
  const logo = await pdf.embedPng(logoBytes);
  const logoSize = 42;
  page.drawImage(logo, {
    x: contentLeft,
    y: y - logoSize,
    width: logoSize,
    height: logoSize,
  });

  const titleX = contentLeft + logoSize + 8;
  const titleW = contentWidth - logoSize - 8;
  const name = SCHOOL.name;
  const nameSize = 11;
  const nameWidth = fontBold.widthOfTextAtSize(name, nameSize);
  page.drawText(name, {
    x: titleX + Math.max((titleW - nameWidth) / 2, 0),
    y: y - 14,
    size: nameSize,
    font: fontBold,
    color: navy,
  });
  const addr = SCHOOL.address;
  const addrSize = 8;
  const addrWidth = font.widthOfTextAtSize(addr, addrSize);
  page.drawText(addr, {
    x: titleX + Math.max((titleW - addrWidth) / 2, 0),
    y: y - 28,
    size: addrSize,
    font,
    color: muted,
  });
  const phone = `Cell: ${SCHOOL.phone}`;
  const phoneWidth = font.widthOfTextAtSize(phone, addrSize);
  page.drawText(phone, {
    x: titleX + Math.max((titleW - phoneWidth) / 2, 0),
    y: y - 40,
    size: addrSize,
    font,
    color: muted,
  });

  y -= 58;
  const certTitle = `Detailed Marks Certificate of ( ${exam.year} )`;
  const certSize = 12;
  const certW = fontBold.widthOfTextAtSize(certTitle, certSize) + 24;
  const certX = contentLeft + (contentWidth - certW) / 2;
  drawBox(page, certX, y - 8, certW, 22, 1);
  page.drawText(certTitle, {
    x: certX + 12,
    y: y - 2,
    size: certSize,
    font: fontBold,
    color: ink,
  });

  y -= 36;
  const infoTop = y;
  const infoRowH = 18;
  const infoRows = [
    ["Student's Name", row.student.name, "Class / Grade", exam.className],
    ["Father's Name", row.student.fatherName, "Roll No", row.student.studentId],
  ];
  const col1 = contentLeft;
  const col2 = contentLeft + contentWidth * 0.22;
  const col3 = contentLeft + contentWidth * 0.55;
  const col4 = contentLeft + contentWidth * 0.72;
  const infoBottom = infoTop - infoRows.length * infoRowH;
  drawBox(page, contentLeft, infoBottom, contentWidth, infoTop - infoBottom, 0.8);
  infoRows.forEach((cells, i) => {
    const rowY = infoTop - (i + 1) * infoRowH + 5;
    drawText(page, fonts, cells[0], col1 + 4, rowY, 8, { color: muted });
    drawText(page, fonts, cells[1] || "—", col2, rowY, 9, { bold: true });
    drawText(page, fonts, cells[2], col3 + 4, rowY, 8, { color: muted });
    drawText(page, fonts, cells[3] || "—", col4, rowY, 9, { bold: true });
    if (i < infoRows.length - 1) {
      drawHLine(page, contentLeft, contentRight, infoTop - (i + 1) * infoRowH);
    }
  });
  drawVLine(page, contentLeft + contentWidth * 0.55, infoBottom, infoTop);

  y = infoBottom - 14;

  const tableTop = y;
  const headerH = 22;
  const rowH = 18;
  const subjectCount = Math.max(exam.subjects.length, 8);
  const footerRows = 2;
  const tableRows = subjectCount + footerRows;
  const tableBottom = tableTop - headerH - tableRows * rowH;
  const subjW = contentWidth * 0.28;
  const maxW = contentWidth * 0.14;
  const marksW = contentWidth * 0.18;
  const remarksX = contentLeft + subjW + maxW + marksW;

  drawBox(page, contentLeft, tableBottom, contentWidth, tableTop - tableBottom, 0.9);
  drawHLine(page, contentLeft, contentRight, tableTop - headerH, 0.9);
  drawVLine(page, contentLeft + subjW, tableBottom, tableTop);
  drawVLine(page, contentLeft + subjW + maxW, tableBottom, tableTop);
  drawVLine(page, remarksX, tableBottom, tableTop);

  const headerY = tableTop - 15;
  drawText(page, fonts, "Subjects", contentLeft + 6, headerY, 9, { bold: true });
  drawText(page, fonts, "Marks", contentLeft + subjW + 10, headerY, 9, { bold: true });
  drawText(page, fonts, exam.term, contentLeft + subjW + maxW + 8, headerY, 9, { bold: true });
  drawText(page, fonts, "Subject Teacher's Remarks", remarksX + 8, headerY, 9, { bold: true });

  const markById = row.marks || {};
  for (let i = 0; i < subjectCount; i++) {
    const lineY = tableTop - headerH - (i + 1) * rowH;
    drawHLine(page, contentLeft, remarksX, lineY);
    const subject = exam.subjects[i];
    const textY = lineY + 5;
    if (subject) {
      drawText(page, fonts, subject.name, contentLeft + 6, textY, 9);
      drawText(page, fonts, String(subject.maxMarks), contentLeft + subjW + 14, textY, 9);
      const obtained = markById[subject.id];
      drawText(
        page,
        fonts,
        obtained == null || obtained === "" ? "" : String(obtained),
        contentLeft + subjW + maxW + 14,
        textY,
        9,
      );
    }
  }

  const subjectsBottom = tableTop - headerH - subjectCount * rowH;
  const totalBottom = subjectsBottom - rowH;
  const ageBottom = totalBottom - rowH;
  drawHLine(page, contentLeft, remarksX, subjectsBottom);
  drawHLine(page, contentLeft, remarksX, totalBottom);
  drawText(page, fonts, "Total Marks", contentLeft + 6, totalBottom + 5, 9, { bold: true });
  drawText(
    page,
    fonts,
    row.summary.hasAny ? `${row.summary.obtained} / ${row.summary.possible}` : "—",
    contentLeft + subjW + maxW + 8,
    totalBottom + 5,
    9,
    { bold: true },
  );
  drawText(page, fonts, "%Age", contentLeft + 6, ageBottom + 5, 9, { bold: true });
  drawText(
    page,
    fonts,
    row.summary.percent != null ? row.summary.percent.toFixed(2) : "—",
    contentLeft + subjW + maxW + 8,
    ageBottom + 5,
    9,
    { bold: true },
  );

  if (row.remarks) {
    const remarkLines = wrapText(row.remarks, 28);
    let ry = tableTop - headerH - 16;
    for (const lineText of remarkLines.slice(0, 12)) {
      drawText(page, fonts, lineText, remarksX + 6, ry, 8);
      ry -= 12;
    }
  }

  y = tableBottom - 22;
  const positionText = row.position
    ? `Position in ${exam.term} is ${ordinal(row.position)} Out of ${classSize}`
    : `Position in ${exam.term} is —`;
  drawText(page, fonts, positionText, contentLeft, y, 10, { bold: true });
  drawRightText(
    page,
    fonts,
    `Over All Grade: ${row.grade || row.summary.grade || "________"}`,
    contentRight,
    y,
    10,
    { bold: true },
  );

  y -= 28;
  drawText(
    page,
    fonts,
    `Result Declaration Date: ${formatDate(exam.declaredOn)}`,
    contentLeft,
    y,
    9,
  );

  y -= 36;
  const sigWidth = contentWidth / 5;
  const labels = [
    "Class Teacher",
    "Checked By",
    "Controller of Examinations",
    "Parents / Guardian",
    "Principal",
  ];
  labels.forEach((label, i) => {
    const x = contentLeft + i * sigWidth;
    drawHLine(page, x + 4, x + sigWidth - 8, y + 12, 0.5);
    drawText(page, fonts, label, x + 4, y - 2, 7, { color: muted });
  });

  drawText(page, fonts, "Errors and omissions excepted (E&OE)", contentLeft, outer + 12, 7, {
    color: muted,
  });
}

function wrapText(text, maxChars) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function buildResultCertificatesPdf(items) {
  const pdf = await PDFDocument.create();
  const fonts = {
    font: await pdf.embedFont(StandardFonts.Helvetica),
    fontBold: await pdf.embedFont(StandardFonts.HelveticaBold),
  };

  if (!items.length) {
    const page = pdf.addPage([PDF_PAGE.width, PDF_PAGE.height]);
    drawText(page, fonts, "No certificates to print.", PDF_PAGE.margin, PDF_PAGE.height / 2, 12, {
      color: muted,
    });
  } else {
    for (const item of items) {
      await drawCertificatePage(pdf, fonts, item);
    }
  }

  return pdf.save();
}

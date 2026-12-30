import { jsPDF } from 'jspdf';
import type { FarmPlanResult, FarmPlannerInput } from '../types/farmPlanner';
import {
  formatArea,
  GOAL_LABELS,
  LABOUR_LABELS,
  SOIL_LABELS,
  UNIT_LABELS,
  WATER_LABELS,
} from './farmPlannerMath';

async function svgElementToPngDataUrl(svgEl: SVGSVGElement): Promise<string | null> {
  try {
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    return await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = 2;
        canvas.width = 860 * scale;
        canvas.height = 540 * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  } catch {
    return null;
  }
}

export async function downloadFarmPlanPdf(input: {
  planName: string;
  farmerName: string;
  form: FarmPlannerInput;
  plan: FarmPlanResult;
  svgElement: SVGSVGElement | null;
}): Promise<void> {
  const { planName, farmerName, form, plan, svgElement } = input;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;
  let y = 14;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageH - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Header Banner
  doc.setFillColor(27, 67, 50); // #1B4332
  doc.roundedRect(margin, y, contentW, 24, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('FarmGuard – AI Smart Farm Planner Report', margin + 6, y + 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 227, 212);
  doc.text(
    `Plan: ${planName}  |  Prepared for: ${farmerName}  |  ${new Date().toLocaleDateString('en-IN')}`,
    margin + 6,
    y + 17.5
  );
  y += 30;

  // Farm Details Grid
  doc.setFillColor(244, 247, 242);
  doc.roundedRect(margin, y, contentW, 24, 2.5, 2.5, 'F');
  doc.setTextColor(26, 36, 30);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Land & Resource Profile', margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const loc = [form.village, form.district, form.state].filter(Boolean).join(', ') || 'India';
  doc.text(
    `Area: ${plan.totalAreaDisplay} (${plan.totalAreaAcres.toFixed(2)} acres)   |   Shape: ${form.shape}   |   Unit: ${UNIT_LABELS[form.unit]}`,
    margin + 4,
    y + 12
  );
  doc.text(
    `Location: ${loc}   |   Soil: ${SOIL_LABELS[form.soilType]}   |   Water: ${WATER_LABELS[form.waterSource]}`,
    margin + 4,
    y + 17
  );
  doc.text(
    `Goal: ${GOAL_LABELS[form.goal]}   |   Labour: ${LABOUR_LABELS[form.labour]}   |   Budget: ${
      form.budgetInr > 0 ? `Rs. ${form.budgetInr.toLocaleString('en-IN')}` : 'Not specified'
    }`,
    margin + 4,
    y + 22
  );
  y += 29;

  // Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(27, 67, 50);
  doc.text(plan.planTitle, margin, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(60, 72, 64);
  const sumLines = doc.splitTextToSize(plan.summary, contentW);
  doc.text(sumLines, margin, y);
  y += sumLines.length * 4.2 + 4;

  // Visual Top-View Blueprint Image
  if (svgElement) {
    const imgData = await svgElementToPngDataUrl(svgElement);
    if (imgData) {
      const imgH = (contentW * 540) / 860;
      ensureSpace(imgH + 8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(27, 67, 50);
      doc.text('Proposed Top-View Farm Layout', margin, y);
      y += 3;
      doc.addImage(imgData, 'PNG', margin, y, contentW, imgH);
      y += imgH + 6;
    }
  }

  // Land Allocation Table
  ensureSpace(35);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(27, 67, 50);
  doc.text('Land Allocation Report (Total = 100%)', margin, y);
  y += 4;

  doc.setFillColor(27, 67, 50);
  doc.rect(margin, y, contentW, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.2);
  doc.text('Section / Activity', margin + 2, y + 4.8);
  doc.text(`Area (${UNIT_LABELS[form.unit]})`, margin + 78, y + 4.8);
  doc.text('Acres', margin + 114, y + 4.8);
  doc.text('Share %', margin + 136, y + 4.8);
  doc.text('Suitability', margin + 156, y + 4.8);
  y += 7;

  plan.allocations.forEach((row, idx) => {
    ensureSpace(8);
    if (idx % 2 === 1) {
      doc.setFillColor(246, 249, 245);
      doc.rect(margin, y, contentW, 6.8, 'F');
    }
    doc.setTextColor(26, 36, 30);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const shortLabel = doc.splitTextToSize(row.label, 73)[0];
    doc.text(shortLabel, margin + 2, y + 4.6);
    doc.text(formatArea(row.areaAcres, form.unit), margin + 78, y + 4.6);
    doc.text(row.areaAcres.toFixed(2), margin + 114, y + 4.6);
    doc.text(`${row.percentage.toFixed(1)}%`, margin + 136, y + 4.6);
    doc.text(row.suitability, margin + 156, y + 4.6);
    y += 6.8;
  });

  // Total Row
  doc.setFillColor(231, 243, 236);
  doc.rect(margin, y, contentW, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(27, 67, 50);
  doc.text('TOTAL', margin + 2, y + 4.8);
  doc.text(formatArea(plan.totalAreaAcres, form.unit), margin + 78, y + 4.8);
  doc.text(plan.totalAreaAcres.toFixed(2), margin + 114, y + 4.8);
  doc.text('100.0%', margin + 136, y + 4.8);
  y += 12;

  // Integrated Synergies
  if (plan.synergies.length > 0) {
    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(27, 67, 50);
    doc.text('How Activities Support Each Other', margin, y);
    y += 5;
    plan.synergies.forEach((syn) => {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(127, 85, 57);
      doc.text(`${syn.from} -> ${syn.to}: ${syn.title}`, margin, y);
      y += 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(55, 68, 60);
      const lines = doc.splitTextToSize(syn.explanation, contentW);
      doc.text(lines, margin, y);
      y += lines.length * 3.8 + 2.5;
    });
    y += 2;
  }

  // Activity Recommendations
  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(27, 67, 50);
  doc.text('Smart Recommendations by Section', margin, y);
  y += 5;

  plan.allocations.forEach((item) => {
    ensureSpace(28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(27, 67, 50);
    doc.text(
      `${item.label} (${formatArea(item.areaAcres, form.unit)} · ${item.percentage}%)`,
      margin,
      y
    );
    y += 4.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(55, 68, 60);
    const details = [
      `Why selected: ${item.whySelected}`,
      `Water: ${item.waterRequirement}  |  Cost note: ${item.estimatedCostInr}`,
      `Infrastructure: ${item.infrastructure}`,
      `Maintenance: ${item.maintenance}`,
    ];
    for (const line of details) {
      const wrapped = doc.splitTextToSize(line, contentW);
      ensureSpace(wrapped.length * 3.7 + 1);
      doc.text(wrapped, margin + 2, y);
      y += wrapped.length * 3.7 + 1;
    }
    y += 3;
  });

  // Disclaimer
  ensureSpace(18);
  doc.setFillColor(251, 247, 243);
  doc.roundedRect(margin, y, contentW, 14, 2, 2, 'F');
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.6);
  doc.setTextColor(107, 68, 42);
  const discLines = doc.splitTextToSize(
    `Source: ${plan.generatedBy === 'gemini-ai' ? 'AI Integrated Planner (Gemini)' : 'Rule-Based Planner'}. ${plan.disclaimer}`,
    contentW - 6
  );
  doc.text(discLines, margin + 3, y + 5);

  const safeSlug = planName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'farm-plan';
  doc.save(`farmguard-${safeSlug}.pdf`);
}

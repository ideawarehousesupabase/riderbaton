import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logoLettering from '@/assets/logo-wordmark-white.png'
import logoMark from '@/assets/logo-mark.png'
import type { EvidencePack } from './evidence'
import { formatDate, formatDateTime, formatElapsed, formatTimeWithSeconds } from './dates'
import { describeReasons } from './readiness'
import { asSentence } from '@/lib/text'

const NAVY: [number, number, number] = [20, 40, 75]
const MARGIN = 14

const imageBytes = async (url: string) => new Uint8Array(await (await fetch(url)).arrayBuffer())

/** Builds the evidence report from mock records and downloads it as a PDF. */
export async function downloadEvidencePdf(pack: EvidencePack, nameOf: (childId: string) => string, generatedAt: string) {
  const pdf = new jsPDF()
  const { journey } = pack

  pdf.setFillColor(...NAVY).rect(0, 0, 210, 26, 'F')
  pdf.setTextColor(255).setFont('helvetica', 'bold').setFontSize(16).text('Evidence pack', MARGIN, 12)
  pdf.setFont('helvetica', 'normal').setFontSize(10)
  pdf.text(`Run ${journey.code}, ${formatDate(journey.date)}. Generated ${formatDateTime(generatedAt)}`, MARGIN, 19)
  const [mark, lettering] = await Promise.all([logoMark, logoLettering].map(imageBytes))
  pdf.addImage(mark, 'PNG', 136, 4, 16.9, 18).addImage(lettering, 'PNG', 155, 8.2, 41, 9.6)

  let y = 33
  const section = (title: string, head: string[], body: string[][], empty: string) => {
    if (y > 260) {
      pdf.addPage()
      y = 18
    }
    pdf.setTextColor(...NAVY).setFont('helvetica', 'bold').setFontSize(11).text(title, MARGIN, y + 4)
    autoTable(pdf, {
      startY: y + 6,
      head: [head],
      body: body.length ? body : [[{ content: empty, colSpan: head.length }]],
      margin: { left: MARGIN, right: MARGIN },
      styles: { fontSize: 8.5, cellPadding: 1.8 },
      headStyles: { fillColor: NAVY },
    })
    y = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6
  }

  section('Journey', ['Detail', 'Record'], [
    ['Route', `${pack.route.id}, ${pack.route.name}`],
    ['Operator', pack.operator],
    ['School', pack.school],
    ['Vehicle', `${pack.vehicle.name}, ${pack.vehicle.type}`],
    ['Passenger assistant', `${pack.assistant.name} (${pack.assistant.id})`],
    ['Status', journey.status],
  ], '')
  section('Readiness results', ['Child', 'Plan', 'Result', 'Reasons', 'Override'], pack.results.map((r) => [
    nameOf(r.childId), `v${r.planVersion}`, r.outcome, describeReasons(r.reasons) || 'None',
    r.override ? `${asSentence(r.override.reason)} ${r.override.approver}` : 'None',
  ]), 'No result recorded')
  section('Medication verification', ['Time', 'Child', 'Event'], pack.medicationScans.map((e) => [
    formatTimeWithSeconds(e.at), e.detail, e.title,
  ]), 'No medication scan was needed')
  section('Baton flags', ['Time', 'Child', 'Category', 'Observation', 'Raised by'], pack.flags.map((f) => [
    formatTimeWithSeconds(f.raisedAt), nameOf(f.childId), f.category, f.observation, f.raisedBy,
  ]), 'No flags were raised for this run')
  section('Protocol actions', ['Time', 'Elapsed', 'Child', 'Action'], pack.protocolRuns.flatMap((run) => run.log.map((l) => [
    formatTimeWithSeconds(l.at), formatElapsed(l.elapsedSeconds), nameOf(run.childId), l.label,
  ])), 'No protocol was run')
  section('Handover', ['Child', 'Named recipient', 'Status', 'Completed', 'Confirmed by'], pack.handovers.map((h) => [
    nameOf(h.childId), `${h.recipient.name} (${h.recipient.relationship})`, h.status,
    h.completedAt ? formatTimeWithSeconds(h.completedAt) : 'Not yet', h.confirmedBy ?? 'Not yet',
  ]), 'No handover recorded')
  section('Timestamped event history', ['Time', 'Event', 'Detail', 'Recorded by'], pack.events.map((e) => [
    formatTimeWithSeconds(e.at), e.title, e.detail, e.actor,
  ]), 'No events recorded')

  pdf.save(`RideBaton-evidence-${journey.code}-${journey.date}.pdf`)
}

import PDFDocument from 'pdfkit'
import { Card } from '@/types/card'
import path from 'path'
import fs from 'fs'

// Physical dimensions: 10cm x 14cm converted to points (1cm = 28.3465pt)
const PAGE_WIDTH = 283.465  // 10cm
const PAGE_HEIGHT = 396.85  // 14cm
const MARGIN = 16  // ~5.5mm margin

// Colors - light theme for printing
const COLORS = {
  text: '#1A1A1A',
  textMuted: '#555555',
  textDimmed: '#888888',
  yellow: '#B8960F',     // darker yellow for print
  green: '#22863A',
  blue: '#2563EB',
  red: '#DC2626',
  purple: '#7C3AED',
  cyan: '#0891B2',
  cardBg: '#F5F5F5',
  border: '#D4D4D4',
  borderLight: '#E5E5E5',
}

function getGradeColor(score: number): string {
  if (score >= 9.5) return COLORS.yellow
  if (score >= 8.5) return COLORS.green
  if (score >= 7.0) return COLORS.blue
  return COLORS.red
}

function getGradeText(grade: number): string {
  if (grade >= 10) return 'PRISTINE'
  if (grade >= 9.5) return 'GEM MINT'
  if (grade >= 9) return 'MINT'
  if (grade >= 8.5) return 'NM-MT+'
  if (grade >= 8) return 'NM-MT'
  if (grade >= 7.5) return 'NEAR MINT+'
  if (grade >= 7) return 'NEAR MINT'
  if (grade >= 6.5) return 'EX-MT+'
  if (grade >= 6) return 'EX-MT'
  if (grade >= 5.5) return 'EXCELLENT+'
  if (grade >= 5) return 'EXCELLENT'
  return 'GOOD'
}

export async function generateReportPDF(card: Card): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: [PAGE_WIDTH, PAGE_HEIGHT],
        margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
        info: {
          Title: `PDT Grading - Certificación #${card.certificationNumber}`,
          Author: 'PDT Grading',
          Subject: `${card.name} - ${card.certificationNumber}`,
        },
      })

      const chunks: Buffer[] = []
      doc.on('data', (chunk: Buffer) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)

      const contentWidth = PAGE_WIDTH - MARGIN * 2

      let y = MARGIN

      // ═══════════════════════════════════════
      // HEADER: Logo
      // ═══════════════════════════════════════
      const logoPath = path.join(process.cwd(), 'src', 'assets', 'logo-print.png')
      const logoFallback = path.join(process.cwd(), 'src', 'assets', 'logotipoblanco.png')
      const useLogo = fs.existsSync(logoPath) ? logoPath : (fs.existsSync(logoFallback) ? logoFallback : null)

      if (useLogo) {
        const logoWidth = 85
        const logoHeight = 13
        const logoX = (PAGE_WIDTH - logoWidth) / 2
        // If using white logo on white bg, draw a dark backing
        if (!fs.existsSync(logoPath)) {
          doc.roundedRect(logoX - 6, y - 3, logoWidth + 12, logoHeight + 6, 3)
            .fillColor('#1A1A1A')
            .fill()
        }
        doc.image(useLogo, logoX, y, { width: logoWidth, height: logoHeight })
        y += logoHeight + 6
      }

      // Title: "Certificado de Autenticidad"
      doc.fontSize(8)
        .fillColor(COLORS.text)
        .font('Helvetica-Bold')
        .text('CERTIFICADO DE AUTENTICIDAD', MARGIN, y, {
          width: contentWidth,
          align: 'center',
        })
      y += 12

      // Separator
      doc.moveTo(MARGIN, y).lineTo(PAGE_WIDTH - MARGIN, y).strokeColor(COLORS.border).lineWidth(0.5).stroke()
      y += 10

      // ═══════════════════════════════════════
      // CARD INFO - Certificate style rows
      // ═══════════════════════════════════════
      const labelX = MARGIN + 4
      const valueX = MARGIN + 60
      const valueWidth = contentWidth - 64
      const lineHeight = 13

      const drawRow = (label: string, value: string) => {
        doc.fontSize(6)
          .fillColor(COLORS.textDimmed)
          .font('Helvetica')
          .text(label, labelX, y + 1)
        doc.fontSize(7)
          .fillColor(COLORS.text)
          .font('Helvetica-Bold')
          .text(value, valueX, y, { width: valueWidth })
        y += lineHeight
      }

      drawRow('Certificación', `#${card.certificationNumber}`)
      drawRow('Nombre', card.name)
      drawRow('Set', card.set)

      const cardNumber = card.number.startsWith('#') ? card.number : `#${card.number}`
      drawRow('Número', cardNumber)
      drawRow('Año', card.year)
      drawRow('Rareza', card.rarity)

      if (card.tcg) {
        drawRow('TCG', card.tcg)
      }

      y += 4

      // Separator
      doc.moveTo(MARGIN, y).lineTo(PAGE_WIDTH - MARGIN, y).strokeColor(COLORS.border).lineWidth(0.5).stroke()
      y += 10

      // ═══════════════════════════════════════
      // FINAL GRADE - Prominent display
      // ═══════════════════════════════════════
      const gradeColor = getGradeColor(card.finalGrade)
      const gradeText = card.gradeText || getGradeText(card.finalGrade)

      doc.fontSize(6)
        .fillColor(COLORS.textDimmed)
        .font('Helvetica')
        .text('CALIFICACIÓN FINAL', MARGIN, y, {
          width: contentWidth,
          align: 'center',
        })
      y += 10

      // Grade circle
      const circleRadius = 26
      const circleCenterX = PAGE_WIDTH / 2
      const circleCenterY = y + circleRadius

      doc.circle(circleCenterX, circleCenterY, circleRadius)
        .lineWidth(2.5)
        .strokeColor(gradeColor)
        .stroke()

      // Grade number
      const gradeStr = card.finalGrade % 1 === 0 ? card.finalGrade.toString() : card.finalGrade.toFixed(1)
      doc.fontSize(20)
        .fillColor(gradeColor)
        .font('Helvetica-Bold')
        .text(gradeStr, circleCenterX - circleRadius, circleCenterY - 12, {
          width: circleRadius * 2,
          align: 'center',
        })

      // Grade text
      doc.fontSize(5.5)
        .fillColor(gradeColor)
        .font('Helvetica')
        .text(gradeText, circleCenterX - circleRadius, circleCenterY + 9, {
          width: circleRadius * 2,
          align: 'center',
        })

      y += circleRadius * 2 + 10

      // ═══════════════════════════════════════
      // SUB-GRADES GRID (2x2)
      // ═══════════════════════════════════════
      const colWidth = contentWidth / 2
      const rowHeight = 40

      const subGrades = [
        {
          label: 'Centrado',
          score: card.centering.finalScore,
          color: COLORS.green,
          details: `Anverso: ${card.centering.frontScore}  |  Reverso: ${card.centering.backScore}`,
        },
        {
          label: 'Esquinas',
          score: card.corners.finalScore,
          color: COLORS.blue,
          details: `Anverso: ${avg(card.corners.front)}  |  Reverso: ${avg(card.corners.back)}`,
        },
        {
          label: 'Bordes',
          score: card.edges.finalScore,
          color: COLORS.purple,
          details: `Anverso: ${avg(card.edges.front)}  |  Reverso: ${avg(card.edges.back)}`,
        },
        {
          label: 'Superficie',
          score: card.surface.finalScore,
          color: COLORS.cyan,
          details: `Curv: ${card.surface.bent}  |  Color: ${card.surface.front.color}/${card.surface.back.color}  |  Rayones: ${card.surface.front.scratches}/${card.surface.back.scratches}`,
        },
      ]

      for (let i = 0; i < 4; i++) {
        const col = i % 2
        const row = Math.floor(i / 2)
        const x = MARGIN + col * colWidth
        const cellY = y + row * rowHeight
        const sg = subGrades[i]
        const cellPadding = 3

        // Card background
        doc.roundedRect(x + cellPadding, cellY, colWidth - cellPadding * 2, rowHeight - 4, 3)
          .fillColor(COLORS.cardBg)
          .fill()

        // Colored left accent bar
        doc.roundedRect(x + cellPadding, cellY, 3, rowHeight - 4, 1.5)
          .fillColor(sg.color)
          .fill()

        // Label
        doc.fontSize(6.5)
          .fillColor(COLORS.text)
          .font('Helvetica-Bold')
          .text(sg.label, x + cellPadding + 8, cellY + 6, { width: colWidth - 50 })

        // Score (right-aligned)
        const scoreColor = getGradeColor(sg.score)
        const scoreStr = sg.score % 1 === 0 ? sg.score.toString() : sg.score.toFixed(1)
        doc.fontSize(12)
          .fillColor(scoreColor)
          .font('Helvetica-Bold')
          .text(scoreStr, x + colWidth - 42, cellY + 3, {
            width: 34,
            align: 'right',
          })

        // Details line
        doc.fontSize(4.5)
          .fillColor(COLORS.textDimmed)
          .font('Helvetica')
          .text(sg.details, x + cellPadding + 8, cellY + 20, {
            width: colWidth - cellPadding * 2 - 12,
          })
      }

      y += rowHeight * 2 + 8

      // ═══════════════════════════════════════
      // FOOTER
      // ═══════════════════════════════════════
      doc.moveTo(MARGIN, y).lineTo(PAGE_WIDTH - MARGIN, y).strokeColor(COLORS.border).lineWidth(0.5).stroke()
      y += 6

      doc.fontSize(5.5)
        .fillColor(COLORS.text)
        .font('Helvetica-Bold')
        .text('pdtgrading.com', MARGIN, y, {
          width: contentWidth,
          align: 'center',
        })
      y += 8

      if (card.gradeDate) {
        const formattedDate = formatDate(card.gradeDate)
        doc.fontSize(5)
          .fillColor(COLORS.textDimmed)
          .font('Helvetica')
          .text(`Fecha de gradeo: ${formattedDate}`, MARGIN, y, {
            width: contentWidth,
            align: 'center',
          })
      }

      doc.end()
    } catch (error) {
      reject(error)
    }
  })
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    const months = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
    ]
    return `${date.getUTCDate()} de ${months[date.getUTCMonth()]} de ${date.getUTCFullYear()}`
  } catch {
    return dateStr
  }
}

// Helper: average of object values (for corners/edges)
function avg(obj: Record<string, number>): string {
  const values = Object.values(obj).filter(v => typeof v === 'number')
  if (values.length === 0) return '—'
  const average = values.reduce((a, b) => a + b, 0) / values.length
  return average % 1 === 0 ? average.toString() : average.toFixed(1)
}

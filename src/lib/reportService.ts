import PDFDocument from 'pdfkit'
import { Card } from '@/types/card'
import path from 'path'
import fs from 'fs'

const PW = 283.465  // 10cm
const PH = 396.85   // 14cm
const M = 14
const W = PW - M * 2

const C = {
  text: '#1A1A1A', muted: '#666666', dim: '#999999',
  yellow: '#B8960F', green: '#22863A', blue: '#2563EB',
  red: '#DC2626', purple: '#7C3AED', cyan: '#0891B2',
  bg: '#F0F0F0', border: '#CCCCCC',
}

function gc(s: number): string {
  if (s >= 9.5) return C.yellow; if (s >= 8.5) return C.green
  if (s >= 7.0) return C.blue; return C.red
}

function gl(g: number): string {
  if (g >= 10) return 'PRISTINE'; if (g >= 9.5) return 'GEM MINT'
  if (g >= 9) return 'MINT'; if (g >= 8.5) return 'NM-MT+'
  if (g >= 8) return 'NM-MT'; if (g >= 7.5) return 'NEAR MINT+'
  if (g >= 7) return 'NEAR MINT'; if (g >= 6.5) return 'EX-MT+'
  if (g >= 6) return 'EX-MT'; if (g >= 5.5) return 'EXCELLENT+'
  if (g >= 5) return 'EXCELLENT'; return 'GOOD'
}

function f(n: number): string { return n % 1 === 0 ? n.toString() : n.toFixed(1) }

function fmtDate(s: string): string {
  try {
    const d = new Date(s)
    const m = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
    return `${d.getUTCDate()} de ${m[d.getUTCMonth()]} de ${d.getUTCFullYear()}`
  } catch { return s }
}

export async function generateReportPDF(card: Card): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: [PW, PH],
        margins: { top: M, bottom: M, left: M, right: M },
        bufferPages: true,
        info: { Title: `PDT Grading - #${card.certificationNumber}`, Author: 'PDT Grading' },
      })

      const chunks: Buffer[] = []
      doc.on('data', (chunk: Buffer) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)

      const t = (s: string, x: number, y: number, sz: number, col: string, font: string, w?: number, align?: string) => {
        doc.fontSize(sz).fillColor(col).font(font)
        doc.text(s, x, y, { width: w, align: (align || 'left') as any, lineBreak: false, height: sz + 2 })
      }

      const hr = (y: number) => {
        doc.moveTo(M, y).lineTo(PW - M, y).strokeColor(C.border).lineWidth(0.5).stroke()
      }

      // ────────────────────────────────────────────────
      // PROPORTIONAL LAYOUT CALCULATION
      // Total usable: PH - 2*M - footer(18) = 350.85pt
      // Sections allocated proportionally:
      //   Header (logo+title):  30pt  (~8.5%)
      //   Grade circle:         72pt  (~20.5%)
      //   Card info:            50pt  (~14.3%)
      //   Desglose label:       14pt  (~4%)
      //   Centrado:             46pt  (~13.1%)
      //   Esquinas:             36pt  (~10.3%)
      //   Bordes:               36pt  (~10.3%)
      //   Superficie:           36pt  (~10.3%)
      //   Separators/gaps:      31pt  (~8.8%)
      // ────────────────────────────────────────────────

      let y = M
      const half = W / 2

      // ══════════════════════════════════
      // HEADER — Logo + Title
      // ══════════════════════════════════
      const logoMain = path.join(process.cwd(), 'src', 'assets', 'logo-print.png')
      const logoFb = path.join(process.cwd(), 'src', 'assets', 'logotipoblanco.png')
      const logo = fs.existsSync(logoMain) ? logoMain : (fs.existsSync(logoFb) ? logoFb : null)
      if (logo) {
        const lw = 85, lh = 13, lx = (PW - lw) / 2
        if (!fs.existsSync(logoMain)) {
          doc.roundedRect(lx - 5, y - 2, lw + 10, lh + 4, 2).fillColor('#1A1A1A').fill()
        }
        doc.image(logo, lx, y, { width: lw, height: lh })
        y += lh + 5
      }
      t('CERTIFICADO DE AUTENTICIDAD', M, y, 7, C.text, 'Helvetica-Bold', W, 'center')
      y += 12
      hr(y); y += 10

      // ══════════════════════════════════
      // GRADE CIRCLE — Hero element
      // ══════════════════════════════════
      const color = gc(card.finalGrade)
      const label = card.gradeText || gl(card.finalGrade)
      const R = 25, cx = PW / 2, cy = y + R

      doc.circle(cx, cy, R).lineWidth(2.5).strokeColor(color).stroke()
      t(f(card.finalGrade), cx - R, cy - 12, 20, color, 'Helvetica-Bold', R * 2, 'center')
      t(label, cx - R, cy + 9, 6, color, 'Helvetica', R * 2, 'center')

      y += R * 2 + 8
      t('CALIFICACIÓN FINAL', M, y, 5.5, C.dim, 'Helvetica', W, 'center')
      y += 10
      hr(y); y += 8

      // ══════════════════════════════════
      // CARD INFO — Two column layout
      // ══════════════════════════════════
      const lOff = 40
      const infoRowH = 11

      const fi = (lbl: string, val: string, x: number, row: number) => {
        const ry = y + row * infoRowH
        t(lbl, x, ry, 5.5, C.dim, 'Helvetica')
        t(val, x + lOff, ry, 6.5, C.text, 'Helvetica-Bold')
      }

      const cn = card.number.startsWith('#') ? card.number : `#${card.number}`
      fi('Cert.', `#${card.certificationNumber}`, M + 2, 0)
      fi('Nombre', card.name, M + 2, 1)
      fi('Set', card.set, M + 2, 2)
      fi('Número', cn, M + half, 0)
      fi('Año', card.year, M + half, 1)
      fi('Rareza', card.rarity, M + half, 2)

      let infoRows = 3
      if (card.tcg) { fi('TCG', card.tcg, M + 2, 3); infoRows = 4 }
      y += infoRows * infoRowH + 6
      hr(y); y += 7

      t('DESGLOSE DE CALIFICACIONES', M, y, 5.5, C.dim, 'Helvetica', W, 'center')
      y += 10

      // ══════════════════════════════════
      // SUB-GRADES — Proportional sections
      // ══════════════════════════════════
      const catHeaderH = 14
      const detRowH = 10
      const sectionGap = 12

      const catH = (name: string, score: number, col: string) => {
        doc.roundedRect(M, y, W, catHeaderH, 2).fillColor(C.bg).fill()
        doc.rect(M, y, 3, catHeaderH).fillColor(col).fill()
        t(name, M + 8, y + 3, 7, C.text, 'Helvetica-Bold')
        t(f(score), PW - M - 28, y + 1.5, 9, gc(score), 'Helvetica-Bold', 24, 'right')
        y += catHeaderH + 2
      }

      const det = (lbl: string, val: string, x: number) => {
        t(lbl, x, y, 5.5, C.dim, 'Helvetica')
        t(val, x + 34, y, 5.5, C.text, 'Helvetica-Bold')
      }

      // ── CENTRADO ──
      catH('Centrado', card.centering.finalScore, C.green)
      det('Anverso:', f(card.centering.frontScore), M + 6)
      det('Reverso:', f(card.centering.backScore), M + half)
      y += detRowH
      const cF = card.centering.front, cB = card.centering.back
      det('Frente:', `Izq ${f(cF.left)}  Arr ${f(cF.top)}${cF.right != null ? `  Der ${f(cF.right)}` : ''}${cF.bottom != null ? `  Abj ${f(cF.bottom)}` : ''}`, M + 6)
      y += detRowH
      det('Reverso:', `Izq ${f(cB.left)}  Arr ${f(cB.top)}${cB.right != null ? `  Der ${f(cB.right)}` : ''}${cB.bottom != null ? `  Abj ${f(cB.bottom)}` : ''}`, M + 6)
      y += sectionGap

      // ── ESQUINAS ──
      catH('Esquinas', card.corners.finalScore, C.blue)
      det('Frente:', `SI ${f(card.corners.front.topLeft)}  SD ${f(card.corners.front.topRight)}  II ${f(card.corners.front.bottomLeft)}  ID ${f(card.corners.front.bottomRight)}`, M + 6)
      y += detRowH
      det('Reverso:', `SI ${f(card.corners.back.topLeft)}  SD ${f(card.corners.back.topRight)}  II ${f(card.corners.back.bottomLeft)}  ID ${f(card.corners.back.bottomRight)}`, M + 6)
      y += sectionGap

      // ── BORDES ──
      catH('Bordes', card.edges.finalScore, C.purple)
      det('Frente:', `Arr ${f(card.edges.front.top)}  Der ${f(card.edges.front.right)}  Abj ${f(card.edges.front.bottom)}  Izq ${f(card.edges.front.left)}`, M + 6)
      y += detRowH
      det('Reverso:', `Arr ${f(card.edges.back.top)}  Der ${f(card.edges.back.right)}  Abj ${f(card.edges.back.bottom)}  Izq ${f(card.edges.back.left)}`, M + 6)
      y += sectionGap

      // ── SUPERFICIE ──
      catH('Superficie', card.surface.finalScore, C.cyan)
      det('Curvatura:', f(card.surface.bent), M + 6)
      y += detRowH
      det('Frente:', `Color ${f(card.surface.front.color)}  Rayones ${f(card.surface.front.scratches)}`, M + 6)
      det('Reverso:', `Color ${f(card.surface.back.color)}  Rayones ${f(card.surface.back.scratches)}`, M + half)

      // ══════════════════════════════════
      // FOOTER — Anchored to bottom
      // ══════════════════════════════════
      const fy = PH - M - 16
      hr(fy)
      t('pdtgrading.com', M, fy + 3, 5.5, C.text, 'Helvetica-Bold', W, 'center')
      if (card.gradeDate) {
        t(`Fecha de gradeo: ${fmtDate(card.gradeDate)}`, M, fy + 11, 4.5, C.dim, 'Helvetica', W, 'center')
      }

      doc.end()
    } catch (error) { reject(error) }
  })
}

import { NextRequest, NextResponse } from 'next/server'
import { CardService } from '@/lib/cardService'
import { validateApiKey } from '@/lib/auth'
import { generateReportPDF } from '@/lib/reportService'

interface RouteParams {
  params: Promise<{ certificationNumber: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    if (!validateApiKey(request)) {
      return NextResponse.json(
        { error: 'Unauthorized. Valid API key required.' },
        { status: 401 }
      )
    }

    const { certificationNumber } = await params
    const certNumber = parseInt(certificationNumber)

    if (isNaN(certNumber)) {
      return NextResponse.json(
        { error: 'Invalid certification number' },
        { status: 400 }
      )
    }

    const card = await CardService.getCardByCertificationNumber(certNumber)

    if (!card) {
      return NextResponse.json(
        { error: 'Card not found' },
        { status: 404 }
      )
    }

    const pdfBuffer = await generateReportPDF(card)

    return new Response(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="PDT-Report-${certNumber}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json(
      { error: 'Internal server error generating report' },
      { status: 500 }
    )
  }
}

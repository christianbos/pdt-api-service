import { NextRequest, NextResponse } from 'next/server'
import { ApiTcgService, SUPPORTED_TCGS } from '@/lib/apiTcgService'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tcg = searchParams.get('tcg')
    const name = searchParams.get('name')
    const limit = parseInt(searchParams.get('limit') || '20')

    if (!tcg || !name) {
      return NextResponse.json(
        { success: false, error: 'Parámetros tcg y name son requeridos' },
        { status: 400 }
      )
    }

    if (!ApiTcgService.isSupported(tcg)) {
      return NextResponse.json({
        success: true,
        data: { cards: [], supported: false, supportedTcgs: SUPPORTED_TCGS },
      })
    }

    const cards = await ApiTcgService.searchCards(tcg, name, limit)

    return NextResponse.json({
      success: true,
      data: { cards, supported: true },
    })
  } catch (error: any) {
    console.error('Error searching TCG cards:', error)
    return NextResponse.json(
      { success: false, error: 'Error al buscar cartas' },
      { status: 500 }
    )
  }
}

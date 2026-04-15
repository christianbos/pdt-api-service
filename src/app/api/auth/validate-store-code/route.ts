import { NextRequest, NextResponse } from 'next/server'
import { InvitationCodeService } from '@/lib/invitationCodeService'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code } = body

    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Código requerido' },
        { status: 400 }
      )
    }

    const result = await InvitationCodeService.validateCode(code)

    return NextResponse.json({
      success: true,
      valid: result.valid,
      message: result.valid ? 'Código válido' : result.error,
    })
  } catch (error: any) {
    console.error('Error validating store code:', error)
    return NextResponse.json(
      { success: false, error: 'Error al validar código' },
      { status: 500 }
    )
  }
}

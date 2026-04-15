import { NextRequest, NextResponse } from 'next/server'
import { InvitationCodeService } from '@/lib/invitationCodeService'
import { validateApiKey } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    if (!validateApiKey(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const codes = await InvitationCodeService.listCodes()

    return NextResponse.json({ success: true, data: { codes } })
  } catch (error: any) {
    console.error('Error listing invitation codes:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!validateApiKey(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const code = await InvitationCodeService.createCode(
      body.code?.toUpperCase().trim(),
      body.maxUses || 1
    )

    return NextResponse.json({
      success: true,
      data: { code },
      message: `Código creado: ${code.code}`
    }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating invitation code:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

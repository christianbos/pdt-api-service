import { NextRequest, NextResponse } from 'next/server'
import { CustomerService } from '@/lib/customerService'
import { requireFlexibleAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authData = await requireFlexibleAuth(request)
    if (!authData) {
      return NextResponse.json(
        { success: false, error: 'Sesión inválida o expirada' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'El parámetro email es requerido' },
        { status: 400 }
      )
    }

    const customer = await CustomerService.findCustomerByEmail(email)

    return NextResponse.json({
      success: true,
      data: {
        customer,
        found: !!customer,
      },
    })
  } catch (error: any) {
    console.error('Error finding customer by email:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Error interno del servidor',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { CustomerService } from '@/lib/customerService'
import { requireFlexibleAuth } from '@/lib/auth'
import { z } from 'zod'

const FindOrCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  email: z.string().email('Email inválido'),
})

export async function POST(request: NextRequest) {
  try {
    const authData = await requireFlexibleAuth(request)
    if (!authData) {
      return NextResponse.json(
        { success: false, error: 'Sesión inválida o expirada' },
        { status: 401 }
      )
    }

    // Solo store_owner y admin pueden usar este endpoint
    if (!['store_owner', 'admin'].includes(authData.claims.role)) {
      return NextResponse.json(
        { success: false, error: 'No tienes permisos para esta acción' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = FindOrCreateSchema.parse(body)

    const { customer, created } = await CustomerService.findOrCreateCustomer(validatedData)

    return NextResponse.json({
      success: true,
      data: {
        customer,
        created,
      },
    }, { status: created ? 201 : 200 })
  } catch (error: any) {
    console.error('Error in find-or-create customer:', error)

    if (error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos de entrada inválidos',
          details: error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        },
        { status: 400 }
      )
    }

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

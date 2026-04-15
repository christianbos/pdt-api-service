import { NextRequest, NextResponse } from 'next/server'
import { UserService } from '@/lib/userService'
import { verifyFirebaseToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    // Verificar JWT token de Firebase
    const authData = await verifyFirebaseToken(request)

    if (!authData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Token de autenticación inválido o expirado. Por favor inicia sesión.'
        },
        { status: 401 }
      )
    }

    console.log('👤 auth/me for:', authData.uid, authData.email)

    // Obtener/crear datos del usuario (con custom claims)
    const userData = await UserService.getAuthMeData(authData.uid, {
      email: authData.email,
      name: authData.name
    })

    if (!userData) {
      return NextResponse.json(
        {
          success: false,
          error: 'No se pudo crear o encontrar el usuario'
        },
        { status: 500 }
      )
    }

    console.log('✅ auth/me OK:', userData.user?.role, {
      hasStore: !!userData.store,
      hasCustomer: !!userData.customer
    })

    // Extract needsTokenRefresh from userData before sending response
    const { needsTokenRefresh, ...userDataClean } = userData as any

    return NextResponse.json({
      success: true,
      data: userDataClean,
      needsTokenRefresh: !!needsTokenRefresh
    })
  } catch (error: any) {
    console.error('❌ Error in /api/auth/me:', error)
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
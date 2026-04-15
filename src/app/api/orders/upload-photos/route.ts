import { NextRequest, NextResponse } from 'next/server'
import { FirebaseStorageService } from '@/lib/firebaseStorage'
import { requireFlexibleAuth } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const authData = await requireFlexibleAuth(request)
    if (!authData) {
      return NextResponse.json(
        { success: false, error: 'Sesión inválida o expirada' },
        { status: 401 }
      )
    }

    // Solo store_owner y admin pueden subir fotos de corroboración
    if (!['store_owner', 'admin'].includes(authData.claims.role)) {
      return NextResponse.json(
        { success: false, error: 'No tienes permisos para esta acción' },
        { status: 403 }
      )
    }

    const storeId = authData.claims.storeId || authData.uid

    const formData = await request.formData()
    const files = formData.getAll('photos') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No se proporcionaron fotos' },
        { status: 400 }
      )
    }

    if (files.length > 5) {
      return NextResponse.json(
        { success: false, error: 'Máximo 5 fotos por solicitud' },
        { status: 400 }
      )
    }

    // Validar tamaño (máximo 10MB por archivo)
    const MAX_SIZE = 10 * 1024 * 1024
    for (const file of files) {
      if (file.size > MAX_SIZE) {
        return NextResponse.json(
          { success: false, error: `El archivo ${file.name} excede el tamaño máximo de 10MB` },
          { status: 400 }
        )
      }
    }

    const uploadResults = []

    // Subir en chunks de 2 para no saturar
    for (let i = 0; i < files.length; i += 2) {
      const chunk = files.slice(i, i + 2)

      const chunkResults = await Promise.all(
        chunk.map(async (file) => {
          const buffer = Buffer.from(await file.arrayBuffer())
          return FirebaseStorageService.uploadCorroborationPhoto(
            buffer,
            storeId,
            file.name
          )
        })
      )

      uploadResults.push(...chunkResults)
    }

    const urls = uploadResults.map(r => r.publicUrl)

    return NextResponse.json({
      success: true,
      data: {
        urls,
        count: urls.length,
      },
    })
  } catch (error: any) {
    console.error('Error uploading corroboration photos:', error)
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

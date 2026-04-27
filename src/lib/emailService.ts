import { OrderStatus, ORDER_STATUS_METADATA } from '@/types/order'

interface OrderCreatedEmailParams {
  customerName: string
  customerEmail: string
  orderUuid: string
  storeName?: string
  cardNames: string[]
  total: number
  trackingUrl: string
}

interface StatusChangeEmailParams {
  customerName: string
  customerEmail: string
  orderUuid: string
  certificationNumbers: number[]
  oldStatus: OrderStatus
  newStatus: OrderStatus
}

export async function sendOrderCreatedEmail(params: OrderCreatedEmailParams): Promise<void> {
  console.log('[EmailService] sendOrderCreatedEmail called:', {
    customerEmail: params.customerEmail || 'MISSING',
    orderUuid: params.orderUuid,
    hasResendKey: !!process.env.RESEND_API_KEY,
    emailFrom: process.env.EMAIL_FROM || 'NOT SET',
  })

  if (!params.customerEmail) {
    console.warn('[EmailService] Skipping email: no customerEmail')
    return
  }
  if (!process.env.RESEND_API_KEY) {
    console.warn('[EmailService] Skipping email: RESEND_API_KEY not set')
    return
  }

  try {
    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'PDT Grading <onboarding@resend.dev>',
      to: params.customerEmail,
      subject: `Nueva orden de gradeo generada — ${params.orderUuid}`,
      template: {
        id: 'orden-creada',
        variables: {
          customerName: params.customerName,
          orderUuid: params.orderUuid,
          storeName: params.storeName || '',
          cardNames: params.cardNames.join(', '),
          total: `$${params.total.toLocaleString('es-MX')} MXN`,
          trackingUrl: params.trackingUrl,
        },
      },
    })
    console.log(`[EmailService] Order created email sent to ${params.customerEmail} for order ${params.orderUuid}`)
  } catch (error) {
    console.error('[EmailService] Error sending order created email:', error)
  }
}

export async function sendOrderStatusChangeEmail(params: StatusChangeEmailParams): Promise<void> {
  // Temporarily disabled
  console.log('[EmailService] Status change email disabled temporarily')
  return

  const oldTitle = ORDER_STATUS_METADATA[params.oldStatus].title
  const newTitle = ORDER_STATUS_METADATA[params.newStatus].title
  const newDescription = ORDER_STATUS_METADATA[params.newStatus].description

  const certList = params.certificationNumbers.length > 0
    ? params.certificationNumbers.map(n => `#${n}`).join(', ')
    : 'Sin cartas asignadas'

  try {
    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'PDT Grading <onboarding@resend.dev>',
      to: params.customerEmail,
      subject: `Tu orden ${params.orderUuid} — ${newTitle}`,
      template: {
        id: 'cambio-de-estado',
        variables: {
          customerName: params.customerName,
          orderUuid: params.orderUuid,
          oldStatus: oldTitle,
          newStatus: newTitle,
          newDescription: newDescription,
          certificationNumbers: certList,
        },
      },
    })
    console.log(`[EmailService] Status change email sent to ${params.customerEmail} for order ${params.orderUuid}`)
  } catch (error) {
    console.error('[EmailService] Error sending status change email:', error)
  }
}

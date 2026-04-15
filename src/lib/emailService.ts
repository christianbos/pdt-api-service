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
  if (!params.customerEmail || !process.env.RESEND_API_KEY) return

  const cardList = params.cardNames.map((name, i) => `
    <tr>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eee; color: #666; font-size: 13px;">${i + 1}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eee; color: #333; font-size: 14px;">${name}</td>
    </tr>
  `).join('')

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
      <!-- Header -->
      <div style="background: #0A0A0A; padding: 32px 24px; text-align: center;">
        <h1 style="color: #ffffff; font-size: 20px; font-weight: 300; margin: 0; letter-spacing: 2px;">PDT GRADING</h1>
      </div>

      <!-- Body -->
      <div style="padding: 32px 24px;">
        <h2 style="color: #1a1a1a; font-size: 22px; font-weight: 400; margin: 0 0 8px 0;">Nueva orden registrada</h2>
        <p style="color: #666; font-size: 14px; margin: 0 0 24px 0;">Hola <strong>${params.customerName}</strong>, se ha creado una orden de gradeo a tu nombre.</p>

        <!-- Order Info Box -->
        <div style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 4px 0; color: #999; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Numero de orden</td>
              <td style="padding: 4px 0; color: #1a1a1a; font-size: 18px; font-weight: 600; text-align: right; font-family: monospace;">${params.orderUuid}</td>
            </tr>
            ${params.storeName ? `<tr>
              <td style="padding: 4px 0; color: #999; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Tienda</td>
              <td style="padding: 4px 0; color: #333; font-size: 14px; text-align: right;">${params.storeName}</td>
            </tr>` : ''}
            <tr>
              <td style="padding: 4px 0; color: #999; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Cartas</td>
              <td style="padding: 4px 0; color: #333; font-size: 14px; text-align: right;">${params.cardNames.length}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #999; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Total</td>
              <td style="padding: 4px 0; color: #1a1a1a; font-size: 16px; font-weight: 600; text-align: right;">$${params.total.toLocaleString('es-MX')} MXN</td>
            </tr>
          </table>
        </div>

        <!-- Card List -->
        <p style="color: #999; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Cartas en esta orden</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
          <thead>
            <tr style="border-bottom: 2px solid #eee;">
              <th style="padding: 8px 12px; text-align: left; color: #999; font-size: 11px; font-weight: 500;">#</th>
              <th style="padding: 8px 12px; text-align: left; color: #999; font-size: 11px; font-weight: 500;">CARTA</th>
            </tr>
          </thead>
          <tbody>
            ${cardList}
          </tbody>
        </table>

        <!-- CTA -->
        <div style="text-align: center; margin: 32px 0;">
          <a href="${params.trackingUrl}" style="display: inline-block; background: #0A0A0A; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 14px; font-weight: 500; letter-spacing: 0.5px;">
            Rastrear mi orden
          </a>
        </div>

        <p style="color: #999; font-size: 13px; text-align: center;">
          Recibiras actualizaciones por email conforme avance el proceso de gradeo.
        </p>
      </div>

      <!-- Footer -->
      <div style="background: #f8f9fa; padding: 20px 24px; text-align: center; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px; margin: 0;">PDT Grading — Certificacion premium de cartas TCG</p>
        <p style="color: #bbb; font-size: 11px; margin: 4px 0 0 0;">Este email fue enviado automaticamente. No respondas a este mensaje.</p>
      </div>
    </div>
  `

  try {
    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'PDT Grading <onboarding@resend.dev>',
      to: params.customerEmail,
      subject: `Orden ${params.orderUuid} — Tu gradeo esta en camino`,
      html: htmlBody,
    })
    console.log(`[EmailService] Order created email sent to ${params.customerEmail} for order ${params.orderUuid}`)
  } catch (error) {
    console.error('[EmailService] Error sending order created email:', error)
  }
}

export async function sendOrderStatusChangeEmail(params: StatusChangeEmailParams): Promise<void> {
  if (!params.customerEmail || !process.env.RESEND_API_KEY) return

  const oldTitle = ORDER_STATUS_METADATA[params.oldStatus].title
  const newTitle = ORDER_STATUS_METADATA[params.newStatus].title
  const newDescription = ORDER_STATUS_METADATA[params.newStatus].description

  const certList = params.certificationNumbers.length > 0
    ? params.certificationNumbers.map(n => `#${n}`).join(', ')
    : 'Sin cartas asignadas'

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a; margin-bottom: 16px;">Actualizacion de tu orden</h2>
      <p style="color: #333; margin-bottom: 8px;">Hola <strong>${params.customerName}</strong>,</p>
      <p style="color: #333; margin-bottom: 16px;">Tu orden <strong>${params.orderUuid}</strong> ha cambiado de estado:</p>
      <div style="background: #f8f9fa; border-radius: 8px; padding: 16px; margin: 16px 0; border-left: 4px solid #2563EB;">
        <p style="margin: 0 0 4px 0; font-size: 16px;"><strong>${oldTitle}</strong> &rarr; <strong>${newTitle}</strong></p>
        <p style="margin: 0; color: #666; font-size: 14px;">${newDescription}</p>
      </div>
      <p style="color: #333;"><strong>Cartas en esta orden:</strong> ${certList}</p>
      <p style="color: #666; font-size: 14px; margin-top: 24px;">Si tienes preguntas, no dudes en contactarnos.</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
      <p style="color: #999; font-size: 12px;">PDT Grading</p>
    </div>
  `

  try {
    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'PDT Grading <onboarding@resend.dev>',
      to: params.customerEmail,
      subject: `Tu orden ${params.orderUuid} - ${newTitle}`,
      html: htmlBody,
    })
    console.log(`[EmailService] Status change email sent to ${params.customerEmail} for order ${params.orderUuid}`)
  } catch (error) {
    console.error('[EmailService] Error sending status change email:', error)
  }
}

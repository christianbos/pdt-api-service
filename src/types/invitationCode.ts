import { z } from 'zod'

export interface InvitationCode {
  documentId: string
  code: string
  isActive: boolean
  maxUses: number
  currentUses: number
  usedBy: string[]       // UIDs of users who used this code
  createdAt: string
  updatedAt: string
}

export const CreateInvitationCodeSchema = z.object({
  code: z.string().min(4, 'El código debe tener al menos 4 caracteres').max(20).optional(),
  maxUses: z.number().min(1).max(100).default(1),
})

export const ValidateCodeSchema = z.object({
  code: z.string().min(1, 'El código es requerido'),
})

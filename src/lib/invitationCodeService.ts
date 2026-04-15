import { db, COLLECTIONS } from '@/lib/firebase'
import { InvitationCode } from '@/types/invitationCode'
import crypto from 'crypto'

export class InvitationCodeService {
  private static readonly COLLECTION = COLLECTIONS.INVITATION_CODES

  static generateCode(): string {
    return crypto.randomBytes(4).toString('hex').toUpperCase()
  }

  static async createCode(customCode?: string, maxUses: number = 1): Promise<InvitationCode> {
    const code = customCode || this.generateCode()
    const now = new Date().toISOString()

    // Check if code already exists
    const existing = await db.collection(this.COLLECTION).where('code', '==', code).get()
    if (!existing.empty) {
      throw new Error('Este código ya existe')
    }

    const docRef = await db.collection(this.COLLECTION).add({
      code,
      isActive: true,
      maxUses,
      currentUses: 0,
      usedBy: [],
      createdAt: now,
      updatedAt: now,
    })

    await docRef.update({ documentId: docRef.id })

    return {
      documentId: docRef.id,
      code,
      isActive: true,
      maxUses,
      currentUses: 0,
      usedBy: [],
      createdAt: now,
      updatedAt: now,
    }
  }

  static async validateCode(code: string): Promise<{ valid: boolean; error?: string }> {
    const snapshot = await db.collection(this.COLLECTION)
      .where('code', '==', code.toUpperCase().trim())
      .limit(1)
      .get()

    if (snapshot.empty) {
      return { valid: false, error: 'Código no encontrado' }
    }

    const doc = snapshot.docs[0]
    const data = doc.data() as InvitationCode

    if (!data.isActive) {
      return { valid: false, error: 'Código desactivado' }
    }

    if (data.currentUses >= data.maxUses) {
      return { valid: false, error: 'Código ya fue utilizado' }
    }

    return { valid: true }
  }

  static async useCode(code: string, uid: string): Promise<void> {
    const snapshot = await db.collection(this.COLLECTION)
      .where('code', '==', code.toUpperCase().trim())
      .limit(1)
      .get()

    if (snapshot.empty) {
      throw new Error('Código no encontrado')
    }

    const doc = snapshot.docs[0]
    const data = doc.data() as InvitationCode

    if (!data.isActive || data.currentUses >= data.maxUses) {
      throw new Error('Código no válido')
    }

    await doc.ref.update({
      currentUses: data.currentUses + 1,
      usedBy: [...data.usedBy, uid],
      updatedAt: new Date().toISOString(),
    })
  }

  static async listCodes(): Promise<InvitationCode[]> {
    const snapshot = await db.collection(this.COLLECTION)
      .orderBy('createdAt', 'desc')
      .get()

    return snapshot.docs.map(doc => ({
      documentId: doc.id,
      ...doc.data(),
    })) as InvitationCode[]
  }

  static async deactivateCode(documentId: string): Promise<void> {
    await db.collection(this.COLLECTION).doc(documentId).update({
      isActive: false,
      updatedAt: new Date().toISOString(),
    })
  }
}

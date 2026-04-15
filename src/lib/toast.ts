import toast from 'react-hot-toast'

export function showSuccess(message: string) {
  toast.success(message, {
    duration: 3000,
    style: {
      background: '#F0FDF4',
      color: '#166534',
      border: '1px solid #BBF7D0',
    },
  })
}

export function showError(message: string) {
  toast.error(message, {
    duration: 4000,
    style: {
      background: '#FEF2F2',
      color: '#991B1B',
      border: '1px solid #FECACA',
    },
  })
}

export function showLoading(message: string) {
  return toast.loading(message, {
    style: {
      background: '#EFF6FF',
      color: '#1E40AF',
      border: '1px solid #BFDBFE',
    },
  })
}

export function dismissToast(toastId: string) {
  toast.dismiss(toastId)
}

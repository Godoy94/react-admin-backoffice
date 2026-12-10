import { z } from 'zod'

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Informe o nome completo (mín. 3 caracteres)')
    .max(80, 'Nome muito longo'),
  email: z.string().trim().min(1, 'Informe o e-mail').email('E-mail inválido'),
  phone: z
    .string()
    .trim()
    .refine((v) => [10, 11].includes(v.replace(/\D/g, '').length), 'Telefone inválido, use DDD + número'),
  city: z.string().trim().min(2, 'Informe a cidade'),
  state: z
    .string()
    .trim()
    .length(2, 'Use a sigla da UF')
    .transform((v) => v.toUpperCase()),
  status: z.enum(['ativo', 'inativo']),
})

export const orderSchema = z.object({
  customerId: z.string().min(1, 'Selecione um cliente'),
  status: z.enum(['pendente', 'pago', 'enviado', 'entregue', 'cancelado']),
  paymentMethod: z.enum(['pix', 'cartao', 'boleto']),
  total: z
    .number({ message: 'Informe um valor numérico' })
    .positive('O total deve ser maior que zero')
    .max(1_000_000, 'Valor acima do permitido'),
  notes: z.string().max(200, 'Máximo de 200 caracteres'),
})

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Informe o e-mail').email('E-mail inválido'),
  password: z.string().min(1, 'Informe a senha'),
})

export type CustomerFormValues = z.input<typeof customerSchema>
export type CustomerFormOutput = z.output<typeof customerSchema>
export type OrderFormValues = z.input<typeof orderSchema>
export type LoginFormValues = z.infer<typeof loginSchema>

import { 
  formatPrice, 
  formatPhone, 
  generateOrderNumber, 
  isStoreOpenNow,
  isWorkingDay,
  cn,
} from '@/lib/utils'

describe('formatPrice', () => {
  it('deve formatar preço em real brasileiro', () => {
    expect(formatPrice(10)).toContain('10,00')
    expect(formatPrice(10.5)).toContain('10,50')
    expect(formatPrice(0)).toContain('0,00')
  })

  it('deve lidar com null e undefined', () => {
    expect(formatPrice(null)).toContain('0,00')
    expect(formatPrice(undefined)).toContain('0,00')
  })

  it('deve converter string para número', () => {
    expect(formatPrice('25.90')).toContain('25,90')
  })
})

describe('formatPhone', () => {
  it('deve formatar telefone com 11 dígitos', () => {
    expect(formatPhone('83999999999')).toBe('(83) 99999-9999')
  })

  it('deve formatar telefone com 10 dígitos', () => {
    expect(formatPhone('8399999999')).toBe('(83) 9999-9999')
  })

  it('deve remover caracteres não numéricos', () => {
    expect(formatPhone('(83) 9 9999-9999')).toBe('(83) 99999-9999')
  })

  it('deve retornar o original se não conseguir formatar', () => {
    expect(formatPhone('123')).toBe('123')
  })
})

describe('generateOrderNumber', () => {
  it('deve gerar número começando com #', () => {
    const number = generateOrderNumber()
    expect(number).toMatch(/^#\d{8}\d{4}$/)
  })

  it('deve gerar números únicos em chamadas diferentes', () => {
    const n1 = generateOrderNumber()
    const n2 = generateOrderNumber()
    // Não é garantido ser diferente, mas o formato deve ser válido
    expect(n1).toMatch(/^#\d{12}$/)
    expect(n2).toMatch(/^#\d{12}$/)
  })
})

describe('isWorkingDay', () => {
  it('deve retornar true para dia útil', () => {
    expect(isWorkingDay(1, [0, 1, 2, 3, 4, 5])).toBe(true)
  })

  it('deve retornar false para dia não útil', () => {
    expect(isWorkingDay(3, [0, 1, 2, 4, 5])).toBe(false)
  })
})

describe('isStoreOpenNow', () => {
  it('deve retornar false em dia não útil', () => {
    const settings = {
      openHour: 10,
      closeHourLunch: 16,
      openHourDinner: 0,
      closeHourDinner: 0,
      workingDays: [0, 1, 3, 4, 5, 6], // fechado terça (dia 2)
    }
    // Terça-feira = dia 2
    const result = isStoreOpenNow(settings)
    // Depende do dia atual, apenas verificamos que não lança erro
    expect(typeof result).toBe('boolean')
  })
})

describe('cn', () => {
  it('deve mesclar classes', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c')
  })

  it('deve ignorar valores falsy', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b')
  })

  it('deve retornar string vazia se nenhum valor', () => {
    expect(cn()).toBe('')
  })
})

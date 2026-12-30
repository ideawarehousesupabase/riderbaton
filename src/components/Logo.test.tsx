import { render, screen } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('is announced once, as the product name', () => {
    render(<Logo />)
    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.getByRole('img', { name: 'RideBaton School Transport' }).getAttribute('src')).toContain('navy')
  })

  it('uses white lettering on dark backgrounds, in both layouts', () => {
    render(<><Logo onDark /><Logo onDark stacked /></>)
    const logos = screen.getAllByRole('img', { name: 'RideBaton School Transport' })
    expect(logos).toHaveLength(2)
    logos.forEach((logo) => expect(logo.getAttribute('src')).toContain('white'))
  })
})

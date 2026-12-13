export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'zinc'
    },
    input: { slots: { root: 'w-full' }, defaultVariants: { size: 'sm' } },
    select: { slots: { base: 'w-full' }, defaultVariants: { size: 'sm' } },
    textarea: { slots: { root: 'w-full' }, defaultVariants: { size: 'sm' } },
    button: {
      slots: { base: 'font-normal' },
      defaultVariants: { color: 'primary', size: 'sm' }
    }
  }
})

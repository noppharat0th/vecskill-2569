export default defineAppConfig({
  ui: {
    colors: {
      primary: 'blue',
      neutral: 'zinc'
    },
    input: { slots: { root: 'w-full' }, defaultVariants: { size: 'sm' } },
    select: { slots: { base: 'w-full' }, defaultVariants: { size: 'sm' } },
    modal: { slots: { overlay: 'bg-gray-900/20 backdrop-blur-[3px]' } },
    textarea: { slots: { root: 'w-full' }, defaultVariants: { size: 'sm' } },
    button: {
      slots: { base: 'font-normal' },
      defaultVariants: { color: 'primary', size: 'sm' }
    }
  }
})

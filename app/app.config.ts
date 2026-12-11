export default defineAppConfig({
  ui: {
    colors: {
      primary: 'blue'
    },
    // ให้ input/select/textarea เต็มความกว้างของ UFormField
    input: { slots: { root: 'w-full' } },
    select: { slots: { base: 'w-full' } },
    textarea: { slots: { root: 'w-full' } },
    button: {
      defaultVariants: { color: 'neutral' }
    }
  }
})

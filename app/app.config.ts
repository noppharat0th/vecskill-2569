export default defineAppConfig({
  ui: {
    colors: {
      primary: 'blue'
    },
    // ปุ่มทุกปุ่มเป็นสีเทา-ดำ ไม่ต้องเขียน color="neutral" ทุกที่
    button: {
      defaultVariants: { color: 'neutral' }
    }
  }
})

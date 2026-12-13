/** Token warna & font Ngefit */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        latar: '#E8E8E6',
        panel: '#FFFFFF',
        tinta: '#141414',
        redup: '#7A7A78',
        isian: '#F0F0EE',
        aksen: '#F7D93E',
        pas: '#2F9E6B',
        sempit: '#E0564A',
        longgar: '#3B7DD8',
        panjang: '#8A5CD6',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { '4xl': '2rem' },
    },
  },
  plugins: [],
}

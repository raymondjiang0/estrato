import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#E9E6DC',
        raised: '#F3F1EA',
        graphite: {
          DEFAULT: '#1C1E22',
          2: '#282B31',
          line: '#3A3E45',
        },
        ink: {
          DEFAULT: '#1C1E22',
          soft: '#5A594F',
        },
        hairline: {
          DEFAULT: '#D6D1C2',
          strong: '#BEB8A6',
        },
        oxide: {
          DEFAULT: '#B06A2C',
          tint: '#EFE0CF',
        },
        bear: '#A84A2C',
        bull: '#2E6E52',
        steel: '#6E7681',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config

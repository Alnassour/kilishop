import type { Config } from 'tailwindcss';
const config: Config = { darkMode: 'class', content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { ink: '#10211b', forest: '#123f32', leaf: '#1a8062', lime: '#d8f26a', cream: '#f7f8f4' }, boxShadow: { soft: '0 16px 44px rgba(17,49,39,.08)' } } }, plugins: [] };
export default config;

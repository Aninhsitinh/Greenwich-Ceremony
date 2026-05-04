/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                'primary': '#003087',
                'primary-light': '#0052CC',
                'primary-dark': '#001f5c',
                'accent-crimson': '#C8102E',
                'accent-crimson-light': '#e5192f',
                'accent-orange': '#f58220',
                'background-light': '#f5f6f8',
                'background-dark': '#101622',
                // University of Greenwich Brand Colors
                'greenwich': {
                    'navy': '#003087',
                    'navy-light': '#0052CC',
                    'crimson': '#C8102E',
                    'blue': '#00A3E0',
                    'gold': '#FFB81C',
                    'green': '#00A651',
                    'gray': '#F5F5F5',
                },
            },
            fontFamily: {
                'display': ['DM Sans', 'Inter', 'sans-serif'],
                'body': ['DM Sans', 'Inter', 'sans-serif'],
                'greenwich': ['DM Sans', 'Montserrat', 'sans-serif'],
            },
            boxShadow: {
                'navy': '0 4px 14px rgba(0, 48, 135, 0.35)',
                'navy-lg': '0 8px 24px rgba(0, 48, 135, 0.45)',
                'crimson': '0 4px 14px rgba(200, 16, 46, 0.35)',
                'glow': '0 0 30px rgba(0, 48, 135, 0.25)',
            },
        },
    },
    plugins: [],
}

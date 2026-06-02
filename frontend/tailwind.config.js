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
                'primary': '#005EB8', // UoG Blue
                'primary-light': '#3ABFF0', // UoG Light Blue
                'primary-dark': '#00033D', // UoG Navy Blue (Used for dark variants and deep backgrounds)
                'accent-turquoise': '#3ADDC2', // UoG Turquoise (Used for highlights, tags, accents)
                
                // UX Standard Colors (Kept for errors/warnings as agreed)
                'accent-crimson': '#ef4444', // Red for errors/deletes
                'accent-orange': '#f59e0b', // Amber/Orange for warnings
                
                'background-light': '#f5f6f8',
                'background-dark': '#101622',
            },
            fontFamily: {
                'display': ['Inter', 'Montserrat', 'sans-serif'],
                'body': ['Montserrat', 'Inter', 'sans-serif'],
                'greenwich': ['Montserrat', 'Inter', 'sans-serif'],
            },
            boxShadow: {
                'navy': '0 4px 14px rgba(0, 3, 61, 0.35)', // Navy Blue
                'navy-lg': '0 8px 24px rgba(0, 3, 61, 0.45)', // Navy Blue
                'crimson': '0 4px 14px rgba(239, 68, 68, 0.35)', // Standard Red 500
                'glow': '0 0 30px rgba(0, 94, 184, 0.25)', // UoG Blue glow
                'glow-light': '0 0 30px rgba(58, 191, 240, 0.25)', // UoG Light Blue glow
            },
        },
    },
    plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./resources/**/*.blade.php",
        "./resources/**/*.js",
        "./resources/**/*.jsx",
    ],
    theme: {
        extend: {
            fontFamily: { sans: ["Segoe UI", "Arial", "sans-serif"] },
        },
    },
    plugins: [],
};

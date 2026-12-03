const btn = document.getElementById('pickImageBtn');
const input = document.getElementById('imageInput');

btn.addEventListener('click', () => {
    input.click();
});

input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Будь ласка, оберіть файл зображення.');
        input.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        sessionStorage.setItem('selectedImage', reader.result);
        sessionStorage.setItem('selectedImageName', file.name);
        window.location.href = 'img.html';
    };
    reader.onerror = () => {
        alert('Не вдалося прочитати файл.');
    };
    reader.readAsDataURL(file);
});

function applyThemeByTime() {
    const hasManualTheme =
        document.body.classList.contains('light-theme') ||
        document.body.classList.contains('dark-theme');

    if (hasManualTheme) return;

    const hour = new Date().getHours();
    const isDay = hour >= 7 && hour < 21;

    document.body.classList.add(isDay ? 'light-theme' : 'dark-theme');
}

applyThemeByTime();
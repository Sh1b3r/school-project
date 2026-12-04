function applyThemeByTime() {
    const hasManualTheme =
        document.body.classList.contains('light-theme') ||
        document.body.classList.contains('dark-theme') ||
        document.body.classList.contains('editor-page') ||
        document.body.classList.contains('download-page');

    if (hasManualTheme) return;

    const hour = new Date().getHours();
    const isDay = hour >= 7 && hour < 21;

    document.body.classList.add(isDay ? 'light-theme' : 'dark-theme');
}

applyThemeByTime();

const pickBtn = document.getElementById('pickImageBtn');
const imageInput = document.getElementById('imageInput');

if (pickBtn && imageInput) {
    pickBtn.addEventListener('click', () => {
        imageInput.click();
    });

    imageInput.addEventListener('change', () => {
        const file = imageInput.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Будь ласка, оберіть файл зображення.');
            imageInput.value = '';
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
}

const previewCanvas = document.getElementById('previewCanvas');
const resolutionSelect = document.getElementById('resolutionSelect');

if (previewCanvas && resolutionSelect) {
    const srcData = sessionStorage.getItem('selectedImage');
    const fileName = sessionStorage.getItem('selectedImageName') || 'image.png';

    const hqSmooth = document.getElementById('hqSmooth');
    const softDenoise = document.getElementById('softDenoise');
    const edgeBoost = document.getElementById('edgeBoost');
    const sharpnessRange = document.getElementById('sharpnessRange');
    const sharpnessValue = document.getElementById('sharpnessValue');
    const applyBtn = document.getElementById('applyBtn');
    const goDownloadBtn = document.getElementById('goDownloadBtn');
    const infoText = document.getElementById('infoText');
    const ctx = previewCanvas.getContext('2d');

    const sourceImg = new Image();

    function renderProcessed() {
        if (!sourceImg.complete || !sourceImg.naturalWidth) return;

        const targetHeight = Number(resolutionSelect.value);
        const aspectRatio = sourceImg.naturalWidth / sourceImg.naturalHeight;
        const targetWidth = Math.round(targetHeight * aspectRatio);

        previewCanvas.width = targetWidth;
        previewCanvas.height = targetHeight;

        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = hqSmooth.checked ? 'high' : 'low';

        const filters = [];
        if (softDenoise.checked) {
            filters.push('blur(0.4px)');
        }
        if (edgeBoost.checked) {
            const boost = Number(sharpnessRange.value);
            filters.push(`contrast(${boost}%)`, `saturate(${Math.min(130, 100 + (boost - 100) * 0.4)}%)`);
        }
        ctx.filter = filters.length ? filters.join(' ') : 'none';

        ctx.drawImage(sourceImg, 0, 0, targetWidth, targetHeight);
        ctx.restore();

        infoText.textContent =
            `Оригінал: ${sourceImg.naturalWidth}×${sourceImg.naturalHeight} → ` +
            `Результат: ${targetWidth}×${targetHeight} (${targetHeight}p)`;
    }

    if (!srcData) {
        infoText.textContent = 'Зображення не знайдено. Поверніться на головну та оберіть файл.';
        goDownloadBtn.disabled = true;
    } else {
        sourceImg.onload = () => renderProcessed();
        sourceImg.src = srcData;
    }

    sharpnessRange.addEventListener('input', () => {
        sharpnessValue.textContent = `${sharpnessRange.value}%`;
    });

    applyBtn.addEventListener('click', renderProcessed);
    resolutionSelect.addEventListener('change', renderProcessed);
    hqSmooth.addEventListener('change', renderProcessed);
    softDenoise.addEventListener('change', renderProcessed);
    edgeBoost.addEventListener('change', renderProcessed);
    sharpnessRange.addEventListener('change', renderProcessed);

    goDownloadBtn.addEventListener('click', () => {
        renderProcessed();
        try {
            const processedDataUrl = previewCanvas.toDataURL('image/png');
            sessionStorage.setItem('processedImage', processedDataUrl);
            sessionStorage.setItem('processedFileName', `enhanced_${resolutionSelect.value}p_${fileName.replace(/\.[^.]+$/, '')}.png`);
            window.location.href = 'download.html';
        } catch (err) {
            alert('Зображення занадто велике для локального перенесення. Спробуйте меншу роздільну здатність (наприклад, 720p або 1080p).');
        }
    });
}

const resultImg = document.getElementById('resultImg');
const downloadLink = document.getElementById('downloadLink');

if (resultImg && downloadLink) {
    const resultData = sessionStorage.getItem('processedImage');
    const downloadName = sessionStorage.getItem('processedFileName') || 'enhanced.png';
    const statusText = document.getElementById('statusText');

    if (resultData) {
        resultImg.src = resultData;
        downloadLink.href = resultData;
        downloadLink.download = downloadName;
        statusText.textContent = `Файл готовий: ${downloadName}`;
    } else {
        statusText.textContent = 'Оброблене зображення не знайдено.';
        downloadLink.style.pointerEvents = 'none';
        downloadLink.style.opacity = '0.5';
    }
}

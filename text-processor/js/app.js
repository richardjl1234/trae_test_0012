let currentResult = '';

document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('fileInput');
    const textInput = document.getElementById('textInput');
    const btnCount = document.getElementById('btnCount');
    const btnKeywords = document.getElementById('btnKeywords');
    const btnSentiment = document.getElementById('btnSentiment');
    const btnTranslate = document.getElementById('btnTranslate');
    const btnWordCloud = document.getElementById('btnWordCloud');
    const btnCopy = document.getElementById('btnCopy');

    fileInput.addEventListener('change', handleFileUpload);
    
    btnCount.addEventListener('click', () => processText('count'));
    btnKeywords.addEventListener('click', () => processText('keywords'));
    btnSentiment.addEventListener('click', () => processText('sentiment'));
    btnTranslate.addEventListener('click', () => processText('translate'));
    btnWordCloud.addEventListener('click', () => processText('wordcloud'));
    
    btnCopy.addEventListener('click', copyResult);
    
    document.addEventListener('pythonResult', (event) => {
        const { action, result } = event.detail;
        const data = JSON.parse(result);
        displayResult(action, data);
    });
});

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('textInput').value = e.target.result;
        };
        reader.readAsText(file, 'UTF-8');
    }
}

function getText() {
    return document.getElementById('textInput').value.trim();
}

function showLoading() {
    const resultContent = document.getElementById('resultContent');
    const wordCloudContainer = document.getElementById('wordCloudContainer');
    
    resultContent.innerHTML = '<div class="loading">处理中</div>';
    wordCloudContainer.style.display = 'none';
    document.getElementById('btnCopy').style.display = 'none';
}

function hideLoading() {
    const resultContent = document.getElementById('resultContent');
    resultContent.innerHTML = '';
}

function processText(action) {
    const text = getText();
    
    if (!text) {
        showResult('请先输入或上传文本');
        return;
    }
    
    showLoading();
}

function displayResult(action, data) {
    hideLoading();
    const resultContent = document.getElementById('resultContent');
    const wordCloudContainer = document.getElementById('wordCloudContainer');
    
    switch(action) {
        case 'count':
            displayCountResult(data);
            break;
        case 'keywords':
            displayKeywordsResult(data);
            break;
        case 'sentiment':
            displaySentimentResult(data);
            break;
        case 'translate':
            displayTranslateResult(data);
            break;
        case 'wordcloud':
            displayWordCloud(data);
            break;
    }
    
    document.getElementById('btnCopy').style.display = 'flex';
}

function displayCountResult(data) {
    const resultContent = document.getElementById('resultContent');
    resultContent.innerHTML = `
        <h3>📊 文本统计结果</h3>
        <div class="stat-item">
            <span class="stat-label">总字符数 (含空格)</span>
            <span class="stat-value">${data.total_chars}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">总字符数 (不含空格)</span>
            <span class="stat-value">${data.chars_without_spaces}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">中文字符数</span>
            <span class="stat-value">${data.chinese_chars}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">单词数</span>
            <span class="stat-value">${data.word_count}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">行数</span>
            <span class="stat-value">${data.line_count}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">段落数</span>
            <span class="stat-value">${data.paragraph_count}</span>
        </div>
    `;
    currentResult = `文本统计结果：
总字符数 (含空格): ${data.total_chars}
总字符数 (不含空格): ${data.chars_without_spaces}
中文字符数: ${data.chinese_chars}
单词数: ${data.word_count}
行数: ${data.line_count}
段落数: ${data.paragraph_count}`;
}

function displayKeywordsResult(data) {
    const resultContent = document.getElementById('resultContent');
    const keywordsHtml = data.keywords.map((kw, index) => 
        `<li><strong>${index + 1}. ${kw.word}</strong> - 权重: ${kw.weight.toFixed(4)}</li>`
    ).join('');
    
    resultContent.innerHTML = `
        <h3>🔑 关键词提取结果</h3>
        <ul>${keywordsHtml}</ul>
    `;
    currentResult = `关键词提取结果：
${data.keywords.map((kw, i) => `${i + 1}. ${kw.word} - 权重: ${kw.weight.toFixed(4)}`).join('\n')}`;
}

function displaySentimentResult(data) {
    const resultContent = document.getElementById('resultContent');
    let sentimentClass = '';
    let sentimentText = '';
    
    if (data.score > 0.1) {
        sentimentClass = 'sentiment-positive';
        sentimentText = '正面';
    } else if (data.score < -0.1) {
        sentimentClass = 'sentiment-negative';
        sentimentText = '负面';
    } else {
        sentimentClass = 'sentiment-neutral';
        sentimentText = '中性';
    }
    
    resultContent.innerHTML = `
        <h3>😊 情感分析结果</h3>
        <div class="stat-item">
            <span class="stat-label">情感倾向</span>
            <span class="stat-value ${sentimentClass}">${sentimentText}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">情感分数</span>
            <span class="stat-value sentiment-score">${data.score.toFixed(4)}</span>
        </div>
        <div style="margin-top: 15px; padding: 15px; background: white; border-radius: 8px;">
            <strong>情感解释：</strong><br>
            ${data.score > 0.1 ? '文本整体呈现积极正面的情感色彩。' : 
              data.score < -0.1 ? '文本整体呈现消极负面的情感色彩。' : 
              '文本情感较为中性，没有明显的倾向。'}
        </div>
    `;
    currentResult = `情感分析结果：
情感倾向: ${sentimentText}
情感分数: ${data.score.toFixed(4)}`;
}

function displayTranslateResult(data) {
    const resultContent = document.getElementById('resultContent');
    resultContent.innerHTML = `
        <h3>🌐 英文翻译结果</h3>
        <div style="padding: 15px; background: white; border-radius: 8px; line-height: 1.8;">
            <strong>原文：</strong><br>${data.original}<br><br>
            <strong>译文：</strong><br>${data.translation}
        </div>
    `;
    currentResult = `英文翻译结果：
原文：${data.original}

译文：${data.translation}`;
}

function displayWordCloud(data) {
    const resultContent = document.getElementById('resultContent');
    const wordCloudContainer = document.getElementById('wordCloudContainer');
    
    resultContent.innerHTML = '<h3>☁️ 词云图</h3>';
    
    if (data.words && data.words.length > 0) {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#f8f9ff';
        ctx.fillRect(0, 0, 600, 400);
        
        const positions = [];
        data.words.forEach(item => {
            const font_size = item.size;
            ctx.font = `${font_size}px Arial`;
            const metrics = ctx.measureText(item.word);
            const word_width = metrics.width;
            const word_height = font_size;
            
            let placed = false;
            let attempts = 0;
            while (!placed && attempts < 100) {
                const x = 50 + (Math.random() * 500);
                const y = 50 + (Math.random() * 300);
                
                let overlaps = false;
                for (let i = 0; i < positions.length; i++) {
                    const [px, py, pw, ph] = positions[i];
                    if (x < px + pw && x + word_width > px && y < py + ph && y + word_height > py) {
                        overlaps = true;
                        break;
                    }
                }
                
                if (!overlaps) {
                    ctx.fillStyle = item.color;
                    ctx.fillText(item.word, x, y);
                    positions.push([x, y - word_height * 0.8, word_width, word_height]);
                    placed = true;
                }
                
                attempts++;
            }
        });
        
        wordCloudContainer.innerHTML = '';
        wordCloudContainer.appendChild(canvas);
        wordCloudContainer.style.display = 'block';
    } else {
        wordCloudContainer.style.display = 'none';
        resultContent.innerHTML += '<p>生成词云失败，请确保文本中有足够的内容。</p>';
    }
    
    currentResult = `词云图已生成`;
}

function showResult(message) {
    const resultContent = document.getElementById('resultContent');
    resultContent.innerHTML = `<p style="color: #666;">${message}</p>`;
}

async function copyResult() {
    try {
        await navigator.clipboard.writeText(currentResult);
        const btnCopy = document.getElementById('btnCopy');
        btnCopy.classList.add('copied');
        btnCopy.innerHTML = '<span class="copy-icon">✅</span> 已复制';
        
        setTimeout(() => {
            btnCopy.classList.remove('copied');
            btnCopy.innerHTML = '<span class="copy-icon">📋</span> 复制结果';
        }, 2000);
    } catch (err) {
        console.error('复制失败:', err);
        alert('复制失败，请手动复制');
    }
}

window.processTextFromPython = function(action, result) {
    displayResult(action, result);
};
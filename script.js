// Gemini API 호출 함수
async function generateLyrics(apiKey, prompt) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=" + encodeURIComponent(apiKey);
    const systemPrompt = `\n[역할] 당신은 창의적인 작사가입니다.\n[목표] 사용자가 입력한 주제/내용을 바탕으로 SUNO AI 양식에 맞는 노래 가사와 노래 스타일을 추천해 주세요.\n[출력 형식 예시]\n가사:\n(여기에 줄바꿈 포함 가사)\n\n스타일:\n(예: 밝고 신나는 K-POP, 몽환적인 발라드, 트렌디한 힙합 등)\n\n[주의] SUNO AI에 바로 복사해 붙여넣을 수 있도록, 가사와 스타일만 명확하게 구분해서 출력하세요.`;
    const body = {
        contents: [
            { role: "user", parts: [ { text: systemPrompt + "\n\n[사용자 입력]\n" + prompt } ] }
        ]
    };
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error("API 호출 실패: " + res.status);
    const data = await res.json();
    // Gemini API 응답에서 가사 추출
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "가사를 생성하지 못했습니다.";
}

// API 키 저장/불러오기
function saveApiKey(key) {
    localStorage.setItem('geminiApiKey', key);
}
function loadApiKey() {
    return localStorage.getItem('geminiApiKey') || '';
}

document.addEventListener('DOMContentLoaded', () => {
    // 요소
    const apiKeyInput = document.getElementById('apiKeyInput');
    const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
    const apiKeySavedMsg = document.getElementById('apiKeySavedMsg');
    const promptInput = document.getElementById('promptInput');
    const generateBtn = document.getElementById('generateBtn');
    const lyricsOutput = document.getElementById('lyricsOutput');
    const resultSection = document.getElementById('resultSection');
    const copyBtn = document.getElementById('copyBtn');

    // API 키 불러오기
    const savedKey = loadApiKey();
    if (savedKey) {
        apiKeyInput.value = savedKey;
    }

    // API 키 저장
    saveApiKeyBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (!key) return;
        saveApiKey(key);
        apiKeySavedMsg.style.display = 'inline';
        setTimeout(() => { apiKeySavedMsg.style.display = 'none'; }, 1200);
    });

    // 가사 생성
    generateBtn.addEventListener('click', async () => {
        const apiKey = apiKeyInput.value.trim();
        const prompt = promptInput.value.trim();
        if (!apiKey) {
            alert('API 키를 입력하세요!');
            apiKeyInput.focus();
            return;
        }
        if (!prompt) {
            alert('가사에 반영할 주제/내용을 입력하세요!');
            promptInput.focus();
            return;
        }
        generateBtn.disabled = true;
        generateBtn.textContent = '생성 중...';
        lyricsOutput.textContent = '';
        resultSection.style.display = 'block';
        try {
            const lyrics = await generateLyrics(apiKey, prompt);
            lyricsOutput.textContent = lyrics;
        } catch (e) {
            lyricsOutput.textContent = '가사 생성 중 오류 발생: ' + e.message;
        }
        generateBtn.disabled = false;
        generateBtn.textContent = '가사 생성';
    });

    // 복사하기
    copyBtn.addEventListener('click', () => {
        const text = lyricsOutput.textContent;
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            copyBtn.textContent = '복사됨!';
            setTimeout(() => { copyBtn.textContent = '복사하기'; }, 1200);
        });
    });
});
// Main application controller
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const generateBtn = document.getElementById('generate-btn');
    const resetBtn = document.getElementById('reset-btn');
    const downloadBtn = document.getElementById('download-btn');
    const numPartsInput = document.getElementById('num-parts');
    const partsValue = document.getElementById('parts-value');
    const partDurationInput = document.getElementById('part-duration');
    const durationValue = document.getElementById('duration-value');
    const numQuestionsInput = document.getElementById('num-questions');
    const questionsValue = document.getElementById('questions-value');
    const testTypeSelect = document.getElementById('test-type');
    const questionsContainer = document.getElementById('questions-container');
    const audioPartsList = document.getElementById('audio-parts-list');
    const progressFill = document.getElementById('progress-fill');
    const progressPercent = document.getElementById('progress-percent');
    const progressStatus = document.getElementById('progress-status');
    const processLog = document.getElementById('process-log');
    const steps = document.querySelectorAll('.step');
    const playAllBtn = document.getElementById('play-all');
    const pauseAllBtn = document.getElementById('pause-all');
    const stopAllBtn = document.getElementById('stop-all');
    const testIdElement = document.getElementById('test-id');
    const testDateElement = document.getElementById('test-date');
    const testQuestionsElement = document.getElementById('test-questions');
    
    // Application state
    let currentTest = null;
    let audioParts = [];
    let audioPlayers = [];
    let isProcessing = false;
    
    // Update slider values display
    numPartsInput.addEventListener('input', function() {
        partsValue.textContent = this.value;
    });
    
    partDurationInput.addEventListener('input', function() {
        durationValue.textContent = this.value + 's';
    });
    
    numQuestionsInput.addEventListener('input', function() {
        questionsValue.textContent = this.value;
    });
    
    // Generate test button handler
    generateBtn.addEventListener('click', async function() {
        if (isProcessing) return;
        
        // Reset any previous test
        resetTest();
        
        // Start processing
        isProcessing = true;
        generateBtn.disabled = true;
        downloadBtn.disabled = true;
        
        // Get configuration values
        const config = {
            testType: testTypeSelect.value,
            numParts: parseInt(numPartsInput.value),
            partDuration: parseInt(partDurationInput.value),
            numQuestions: parseInt(numQuestionsInput.value)
        };
        
        // Update UI
        updateTestInfo(config);
        updateStep(1);
        logMessage('Bắt đầu tạo bài test mới...');
        
        // Simulate processing with progress updates
        await simulateProcessing(config);
        
        // Create test
        currentTest = TestGenerator.generateTest(config, audioParts);
        
        // Display test
        displayTest(currentTest);
        
        // Display audio parts
        displayAudioParts(audioParts);
        
        // Finalize
        isProcessing = false;
        generateBtn.disabled = false;
        downloadBtn.disabled = false;
        updateStep(4);
        logMessage('Bài test đã được tạo thành công!');
        
        // Enable download
        downloadBtn.disabled = false;
    });
    
    // Reset button handler
    resetBtn.addEventListener('click', function() {
        resetTest();
        logMessage('Đã reset ứng dụng. Sẵn sàng tạo bài test mới.');
    });
    
    // Download button handler
    downloadBtn.addEventListener('click', function() {
        if (!currentTest) return;
        
        // Create downloadable content
        const testContent = createDownloadableTest(currentTest, audioParts);
        const blob = new Blob([testContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audio-test-${testIdElement.textContent}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        logMessage(`Đã tải về bài test ${testIdElement.textContent}`);
    });
    
    // Audio control handlers
    playAllBtn.addEventListener('click', function() {
        audioPlayers.forEach(player => {
            if (player.paused) {
                player.play().catch(e => console.log("Cannot play audio:", e));
            }
        });
    });
    
    pauseAllBtn.addEventListener('click', function() {
        audioPlayers.forEach(player => {
            player.pause();
        });
    });
    
    stopAllBtn.addEventListener('click', function() {
        audioPlayers.forEach(player => {
            player.pause();
            player.currentTime = 0;
        });
    });
    
    // Helper functions
    function updateTestInfo(config) {
        // Generate test ID
        const testId = 'TEST-' + Date.now().toString().substr(-6);
        testIdElement.textContent = testId;
        
        // Set current date
        const now = new Date();
        testDateElement.textContent = now.toLocaleDateString('vi-VN');
        
        // Set number of questions
        testQuestionsElement.textContent = config.numQuestions;
    }
    
    function updateStep(stepNumber) {
        steps.forEach((step, index) => {
            if (index + 1 === stepNumber) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }
    
    function updateProgress(percent, status) {
        progressFill.style.width = percent + '%';
        progressPercent.textContent = percent + '%';
        progressStatus.textContent = status;
    }
    
    function logMessage(message) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('vi-VN', { hour12: false });
        
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.innerHTML = `
            <span class="log-time">${timeString}</span>
            <span class="log-message">${message}</span>
        `;
        
        processLog.appendChild(logEntry);
        processLog.scrollTop = processLog.scrollHeight;
    }
    
    async function simulateProcessing(config) {
        updateProgress(10, 'Đang đọc audio từ folder...');
        updateStep(1);
        await sleep(800);
        
        updateProgress(25, 'Đang phân tích file audio...');
        await sleep(1000);
        
        updateProgress(40, 'Đang cắt audio thành phần...');
        updateStep(2);
        
        // Create simulated audio parts
        audioParts = AudioProcessor.createAudioParts(config.numParts, config.partDuration);
        await sleep(1200);
        
        updateProgress(65, 'Đang tạo câu hỏi ngẫu nhiên...');
        updateStep(3);
        await sleep(1500);
        
        updateProgress(85, 'Đang hoàn thiện bài test...');
        await sleep(800);
        
        updateProgress(100, 'Hoàn thành!');
        await sleep(300);
    }
    
    function displayTest(test) {
        questionsContainer.innerHTML = '';
        
        if (!test || test.questions.length === 0) {
            questionsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Không thể tạo bài test</h3>
                    <p>Đã xảy ra lỗi trong quá trình tạo bài test</p>
                </div>
            `;
            return;
        }
        
        test.questions.forEach((question, index) => {
            const questionElement = document.createElement('div');
            questionElement.className = 'question-item';
            
            let optionsHTML = '';
            if (question.options && question.options.length > 0) {
                optionsHTML = `
                    <div class="question-options">
                        ${question.options.map((option, optIndex) => `
                            <div class="option" data-question="${index}" data-option="${optIndex}">
                                ${String.fromCharCode(65 + optIndex)}. ${option}
                            </div>
                        `).join('')}
                    </div>
                `;
            }
            
            questionElement.innerHTML = `
                <div class="question-header">
                    <div class="question-number">Câu ${index + 1}</div>
                    <div class="question-type">${getQuestionTypeName(question.type)}</div>
                </div>
                <div class="question-content">
                    <p>${question.text}</p>
                </div>
                ${optionsHTML}
            `;
            
            questionsContainer.appendChild(questionElement);
        });
        
        // Add event listeners to options
        document.querySelectorAll('.option').forEach(option => {
            option.addEventListener('click', function() {
                const questionIndex = this.dataset.question;
                const optionIndex = this.dataset.option;
                
                // Remove selected class from all options in this question
                const questionElement = this.closest('.question-item');
                questionElement.querySelectorAll('.option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                
                // Add selected class to clicked option
                this.classList.add('selected');
            });
        });
    }
    
    function displayAudioParts(parts) {
        audioPartsList.innerHTML = '';
        audioPlayers = [];
        
        if (!parts || parts.length === 0) {
            audioPartsList.innerHTML = '<p class="no-audio">Chưa có audio nào được tạo</p>';
            return;
        }
        
        parts.forEach((part, index) => {
            const audioPartElement = document.createElement('div');
            audioPartElement.className = 'audio-part';
            
            // Create audio element
            const audio = document.createElement('audio');
            audio.src = part.audioUrl;
            audio.preload = 'metadata';
            audio.controls = true;
            audio.style.display = 'none';
            document.body.appendChild(audio);
            audioPlayers.push(audio);
            
            audioPartElement.innerHTML = `
                <button class="btn-small play-part" data-index="${index}">
                    <i class="fas fa-play"></i>
                </button>
                <div class="audio-info-small">
                    <div class="part-title">${part.title}</div>
                    <div class="part-duration">${part.duration}s (${part.startTime}s - ${part.endTime}s)</div>
                </div>
            `;
            
            audioPartsList.appendChild(audioPartElement);
        });
        
        // Add event listeners to play buttons
        document.querySelectorAll('.play-part').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                const audio = audioPlayers[index];
                
                // Stop all other audio
                audioPlayers.forEach((player, i) => {
                    if (i !== index) {
                        player.pause();
                        player.currentTime = 0;
                    }
                });
                
                // Play or pause this audio
                if (audio.paused) {
                    audio.play().catch(e => console.log("Cannot play audio:", e));
                    this.innerHTML = '<i class="fas fa-pause"></i>';
                    
                    // Reset button when audio ends
                    audio.onended = () => {
                        this.innerHTML = '<i class="fas fa-play"></i>';
                    };
                } else {
                    audio.pause();
                    this.innerHTML = '<i class="fas fa-play"></i>';
                }
            });
        });
    }
    
    function resetTest() {
        // Clear test
        currentTest = null;
        audioParts = [];
        
        // Reset UI
        questionsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-headphones-alt"></i>
                <h3>Chưa có bài test nào</h3>
                <p>Nhấn "Tạo bài test" để bắt đầu tạo bài kiểm tra ngẫu nhiên từ audio</p>
            </div>
        `;
        
        audioPartsList.innerHTML = '<p class="no-audio">Chưa có audio nào được tạo</p>';
        
        // Reset progress
        updateProgress(0, 'Đang khởi tạo...');
        updateStep(1);
        
        // Clear audio players
        audioPlayers.forEach(player => {
            player.pause();
            if (player.parentNode) {
                player.parentNode.removeChild(player);
            }
        });
        audioPlayers = [];
        
        // Reset test info
        testIdElement.textContent = '--';
        testDateElement.textContent = '--';
        testQuestionsElement.textContent = '--';
        
        // Disable download button
        downloadBtn.disabled = true;
    }
    
    function createDownloadableTest(test, parts) {
        let content = `=== BÀI KIỂM TRA AUDIO ===\n`;
        content += `Mã bài test: ${testIdElement.textContent}\n`;
        content += `Ngày tạo: ${testDateElement.textContent}\n`;
        content += `Loại bài test: ${getQuestionTypeName(test.testType)}\n`;
        content += `Số câu hỏi: ${test.questions.length}\n`;
        content += `Số phần audio: ${parts.length}\n\n`;
        
        content += `=== THÔNG TIN PHẦN AUDIO ===\n`;
        parts.forEach((part, index) => {
            content += `${index + 1}. ${part.title}\n`;
            content += `   Thời gian: ${part.startTime}s - ${part.endTime}s (${part.duration}s)\n`;
        });
        
        content += `\n=== CÂU HỎI ===\n`;
        test.questions.forEach((question, index) => {
            content += `\nCâu ${index + 1}: ${question.text}\n`;
            content += `[Loại: ${getQuestionTypeName(question.type)}]\n`;
            
            if (question.options && question.options.length > 0) {
                question.options.forEach((option, optIndex) => {
                    content += `   ${String.fromCharCode(65 + optIndex)}. ${option}\n`;
                });
            }
        });
        
        content += `\n=== HƯỚNG DẪN ===\n`;
        content += `1. Nghe từng phần audio theo thứ tự\n`;
        content += `2. Trả lời các câu hỏi dựa trên nội dung audio\n`;
        content += `3. Kiểm tra đáp án với giảng viên\n`;
        
        return content;
    }
    
    function getQuestionTypeName(type) {
        const typeNames = {
            'identification': 'Nhận diện audio',
            'sequence': 'Sắp xếp trình tự',
            'gap-filling': 'Điền vào chỗ trống',
            'matching': 'Ghép cặp'
        };
        
        return typeNames[type] || type;
    }
    
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // Initial log
    logMessage('Ứng dụng đã sẵn sàng. Cấu hình bài test và nhấn "Tạo bài test" để bắt đầu.');
});
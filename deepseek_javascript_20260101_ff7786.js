// Test Generator Module
const TestGenerator = {
    generateTest: function(config, audioParts) {
        const test = {
            id: 'TEST-' + Date.now().toString().substr(-6),
            testType: config.testType,
            questions: [],
            audioParts: audioParts,
            createdAt: new Date().toISOString()
        };
        
        // Generate questions based on test type
        switch(config.testType) {
            case 'identification':
                test.questions = this.generateIdentificationQuestions(config.numQuestions, audioParts);
                break;
            case 'sequence':
                test.questions = this.generateSequenceQuestions(config.numQuestions, audioParts);
                break;
            case 'gap-filling':
                test.questions = this.generateGapFillingQuestions(config.numQuestions, audioParts);
                break;
            case 'matching':
                test.questions = this.generateMatchingQuestions(config.numQuestions, audioParts);
                break;
            default:
                test.questions = this.generateIdentificationQuestions(config.numQuestions, audioParts);
        }
        
        return test;
    },
    
    generateIdentificationQuestions: function(numQuestions, audioParts) {
        const questions = [];
        const usedParts = new Set();
        
        for (let i = 0; i < numQuestions && i < audioParts.length; i++) {
            // Select a random audio part that hasn't been used
            let partIndex;
            do {
                partIndex = Math.floor(Math.random() * audioParts.length);
            } while (usedParts.has(partIndex) && usedParts.size < audioParts.length);
            
            usedParts.add(partIndex);
            const part = audioParts[partIndex];
            
            // Create question
            const question = {
                id: i + 1,
                type: 'identification',
                text: `Nghe phần audio và cho biết nội dung chính của phần này là gì?`,
                audioPartId: part.id,
                options: this.generateOptionsForIdentification(part, audioParts),
                correctAnswer: 0 // First option is always correct in our generation
            };
            
            questions.push(question);
        }
        
        return questions;
    },
    
    generateSequenceQuestions: function(numQuestions, audioParts) {
        const questions = [];
        
        for (let i = 0; i < numQuestions; i++) {
            // Select 3-4 random parts for sequencing
            const numPartsInSequence = Math.min(3 + Math.floor(Math.random() * 2), audioParts.length);
            const shuffledParts = AudioProcessor.shuffleArray([...audioParts.slice(0, Math.min(10, audioParts.length))])
                .slice(0, numPartsInSequence);
            
            const question = {
                id: i + 1,
                type: 'sequence',
                text: `Sắp xếp các phần audio sau theo đúng trình tự xuất hiện trong bài:`,
                parts: shuffledParts.map(p => ({ id: p.id, title: p.title })),
                correctOrder: shuffledParts.map(p => p.id).sort((a, b) => a - b),
                options: [] // Sequence questions don't have multiple choice
            };
            
            questions.push(question);
        }
        
        return questions;
    },
    
    generateGapFillingQuestions: function(numQuestions, audioParts) {
        const questions = [];
        const phrases = [
            "phần đầu tiên của bài",
            "đoạn giữa của audio",
            "phần kết thúc",
            "đoạn có nhịp điệu nhanh",
            "phần có giọng nói chậm rãi",
            "đoạn có âm thanh nền",
            "phần có tiếng động mạnh",
            "đoạn có nhiều người nói"
        ];
        
        for (let i = 0; i < numQuestions; i++) {
            const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
            
            const question = {
                id: i + 1,
                type: 'gap-filling',
                text: `Phần audio nào sau đây có thể mô tả là "${randomPhrase}"?`,
                options: this.generateOptionsForGapFilling(audioParts),
                correctAnswer: Math.floor(Math.random() * 4)
            };
            
            questions.push(question);
        }
        
        return questions;
    },
    
    generateMatchingQuestions: function(numQuestions, audioParts) {
        const questions = [];
        
        for (let i = 0; i < numQuestions; i++) {
            // Select 3-4 parts for matching
            const numMatches = Math.min(4, Math.floor(audioParts.length / 2));
            const selectedParts = audioParts.slice(0, numMatches);
            const descriptions = this.generateDescriptionsForParts(selectedParts);
            
            const question = {
                id: i + 1,
                type: 'matching',
                text: `Ghép các phần audio với mô tả phù hợp:`,
                items: selectedParts.map((part, index) => ({
                    audioId: part.id,
                    description: descriptions[index]
                })),
                options: [] // Matching questions have a different interface
            };
            
            questions.push(question);
        }
        
        return questions;
    },
    
    generateOptionsForIdentification: function(correctPart, allParts) {
        const options = [];
        
        // Add correct option
        const correctDescriptions = [
            `Phần từ ${correctPart.startTime}s đến ${correctPart.endTime}s, chứa thông tin chính về chủ đề`,
            `Đoạn audio có độ dài ${correctPart.duration} giây, nói về nội dung cốt lõi`,
            `Phần thứ ${correctPart.id} của bài, có nội dung quan trọng nhất`,
            `Đoạn từ ${correctPart.startTime}s, là phần trọng tâm của bài`
        ];
        
        options.push(correctDescriptions[Math.floor(Math.random() * correctDescriptions.length)]);
        
        // Add incorrect options from other parts
        const otherParts = allParts.filter(p => p.id !== correctPart.id);
        const shuffledParts = AudioProcessor.shuffleArray(otherParts).slice(0, 3);
        
        shuffledParts.forEach(part => {
            const incorrectDescriptions = [
                `Phần từ ${part.startTime}s đến ${part.endTime}s, chứa thông tin phụ`,
                `Đoạn audio có độ dài ${part.duration} giây, là phần mở đầu`,
                `Phần thứ ${part.id} của bài, có nội dung bổ trợ`,
                `Đoạn từ ${part.startTime}s, là phần giới thiệu`
            ];
            
            options.push(incorrectDescriptions[Math.floor(Math.random() * incorrectDescriptions.length)]);
        });
        
        // Shuffle options
        return AudioProcessor.shuffleArray(options);
    },
    
    generateOptionsForGapFilling: function(audioParts) {
        const options = [];
        const selectedParts = AudioProcessor.shuffleArray([...audioParts]).slice(0, 4);
        
        selectedParts.forEach(part => {
            options.push(`Phần ${part.id}: ${part.startTime}s - ${part.endTime}s`);
        });
        
        return options;
    },
    
    generateDescriptionsForParts: function(parts) {
        const descriptionTemplates = [
            "có nhịp điệu nhanh",
            "giọng nói trầm ấm",
            "có âm thanh nền nhẹ",
            "tốc độ vừa phải",
            "có khoảng lặng ngắn",
            "âm lượng tăng dần",
            "giọng nói rõ ràng",
            "có tiếng động nhỏ"
        ];
        
        const shuffledDescriptions = AudioProcessor.shuffleArray([...descriptionTemplates]);
        return parts.map((_, index) => shuffledDescriptions[index % shuffledDescriptions.length]);
    }
};
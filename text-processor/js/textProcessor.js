const TextProcessor = {
    stopWords: ['的', '了', '和', '是', '就', '都', '而', '及', '与', '着', '或', '一个', '没有', '我们', '你们', '他们', '它们', '这', '那', '这些', '那些', '什么', '怎么', '为什么', '因为', '所以', '但是', '然而', '虽然', '如果', '可以', '可能', '应该', '会', '能', '要', '在', '有', '不', '人', '上', '也', '很', '到', '说', '要', '去', '会', '着', '没有', '看', '好', '自己', '这'],
    
    positiveWords: ['好', '棒', '美', '爱', '喜欢', '优秀', '精彩', '成功', '快乐', '幸福', '高兴', '满意', '赞', '支持', '感谢', '希望', '梦想', '自由', '和平', '健康', '安全', '温暖', '光明', '美好', '完美', '顺利', '胜利', '进步', '创新', '和谐', '繁荣'],
    
    negativeWords: ['坏', '差', '丑', '恨', '讨厌', '失败', '悲伤', '痛苦', '难过', '失望', '愤怒', '糟糕', '可怕', '危险', '困难', '问题', '错误', '损失', '伤害', '破坏', '战争', '疾病', '死亡', '黑暗', '绝望', '恐惧', '焦虑', '紧张', '压力', '烦恼'],
    
    translations: {
        '你好': 'Hello', '谢谢': 'Thank you', '再见': 'Goodbye', '爱': 'Love', '幸福': 'Happiness',
        '快乐': 'Happy', '悲伤': 'Sad', '希望': 'Hope', '梦想': 'Dream', '成功': 'Success',
        '失败': 'Failure', '学习': 'Learn', '工作': 'Work', '生活': 'Life', '朋友': 'Friend',
        '家人': 'Family', '时间': 'Time', '金钱': 'Money', '健康': 'Health', '自由': 'Freedom',
        '和平': 'Peace', '美丽': 'Beautiful', '优秀': 'Excellent', '精彩': 'Wonderful',
        '困难': 'Difficult', '问题': 'Problem', '答案': 'Answer', '帮助': 'Help',
        '支持': 'Support', '理解': 'Understand', '相信': 'Believe', '努力': 'Effort',
        '坚持': 'Persist', '放弃': 'Give up', '开始': 'Start', '结束': 'End',
        '重要': 'Important', '有趣': 'Interesting', '无聊': 'Boring', '简单': 'Simple',
        '复杂': 'Complex', '容易': 'Easy', '困难': 'Hard', '快': 'Fast', '慢': 'Slow',
        '高': 'High', '低': 'Low', '大': 'Big', '小': 'Small', '多': 'Many', '少': 'Few',
        '好': 'Good', '坏': 'Bad', '长': 'Long', '短': 'Short', '新': 'New', '旧': 'Old',
        '真': 'True', '假': 'False', '对': 'Right', '错': 'Wrong'
    },
    
    countText(text) {
        const totalChars = text.length;
        const charsWithoutSpaces = text.replace(/\s/g, '').length;
        const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
        const words = text.match(/[a-zA-Z]+/g) || [];
        const wordCount = words.length;
        const lines = text.split('\n');
        const lineCount = lines.length;
        const paragraphs = text.split('\n\n').filter(p => p.trim());
        const paragraphCount = paragraphs.length;
        
        return {
            total_chars: totalChars,
            chars_without_spaces: charsWithoutSpaces,
            chinese_chars: chineseChars,
            word_count: wordCount,
            line_count: lineCount,
            paragraph_count: paragraphCount
        };
    },
    
    extractKeywords(text, topN = 10) {
        text = text.toLowerCase();
        text = text.replace(/[^\u4e00-\u9fff\w\s]/g, ' ');
        
        const words = text.match(/[\u4e00-\u9fff]+|[a-zA-Z]+/g) || [];
        const filteredWords = words.filter(word => word.length >= 2 && !this.stopWords.includes(word));
        
        const wordCounts = {};
        filteredWords.forEach(word => {
            wordCounts[word] = (wordCounts[word] || 0) + 1;
        });
        
        const total = Object.values(wordCounts).reduce((a, b) => a + b, 0);
        if (total === 0) return { keywords: [] };
        
        const keywords = [];
        Object.entries(wordCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, topN)
            .forEach(([word, count]) => {
                const tf = count / total;
                const weight = tf * 1.0;
                keywords.push({ word, weight });
            });
        
        return { keywords };
    },
    
    analyzeSentiment(text) {
        const textLower = text.toLowerCase();
        const words = textLower.match(/[\u4e00-\u9fff]+|[a-zA-Z]+/g) || [];
        
        let positiveCount = 0;
        let negativeCount = 0;
        
        words.forEach(word => {
            if (this.positiveWords.includes(word)) positiveCount++;
            if (this.negativeWords.includes(word)) negativeCount++;
        });
        
        const total = positiveCount + negativeCount;
        const score = total === 0 ? 0.0 : (positiveCount - negativeCount) / total;
        
        return { score };
    },
    
    translateToEnglish(text) {
        let processedText = text.replace(/。/g, '. ').replace(/，/g, ', ').replace(/！/g, '! ').replace(/？/g, '? ');
        let result = '';
        
        for (let char of processedText) {
            if (char in this.translations) {
                result += this.translations[char] + ' ';
            } else if (/[\u4e00-\u9fff]/.test(char)) {
                result += `[${char}]`;
            } else {
                result += char;
            }
        }
        
        return { original: processedText, translation: result.trim() };
    },
    
    generateWordCloud(text) {
        text = text.toLowerCase();
        text = text.replace(/[^\u4e00-\u9fff\w\s]/g, ' ');
        
        const words = text.match(/[\u4e00-\u9fff]+|[a-zA-Z]+/g) || [];
        const filteredWords = words.filter(word => word.length >= 2 && !this.stopWords.includes(word));
        
        if (filteredWords.length === 0) return { words: [] };
        
        const wordCounts = {};
        filteredWords.forEach(word => {
            wordCounts[word] = (wordCounts[word] || 0) + 1;
        });
        
        const maxCount = Math.max(...Object.values(wordCounts));
        const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#38f9d7', '#fa709a', '#fee140'];
        
        const wordItems = [];
        Object.entries(wordCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 30)
            .forEach(([word, count]) => {
                const fontSize = 16 + (count / maxCount) * 40;
                const color = colors[word.charCodeAt(0) % colors.length];
                wordItems.push({ word, size: fontSize, color });
            });
        
        return { words: wordItems };
    },
    
    processText(action, text) {
        switch(action) {
            case 'count':
                return this.countText(text);
            case 'keywords':
                return this.extractKeywords(text);
            case 'sentiment':
                return this.analyzeSentiment(text);
            case 'translate':
                return this.translateToEnglish(text);
            case 'wordcloud':
                return this.generateWordCloud(text);
            default:
                return { error: '未知操作' };
        }
    }
};
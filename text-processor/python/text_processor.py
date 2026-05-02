import json
import re
import math
from collections import Counter

def count_text(text):
    total_chars = len(text)
    chars_without_spaces = len(text.replace(' ', '').replace('\n', '').replace('\t', ''))
    chinese_chars = sum(1 for c in text if '\u4e00' <= c <= '\u9fff')
    
    words = re.findall(r'[a-zA-Z]+', text)
    word_count = len(words)
    
    lines = text.split('\n')
    line_count = len(lines)
    
    paragraphs = [p for p in text.split('\n\n') if p.strip()]
    paragraph_count = len(paragraphs)
    
    return {
        'total_chars': total_chars,
        'chars_without_spaces': chars_without_spaces,
        'chinese_chars': chinese_chars,
        'word_count': word_count,
        'line_count': line_count,
        'paragraph_count': paragraph_count
    }

def extract_keywords(text, top_n=10):
    text = text.lower()
    text = re.sub(r'[^\u4e00-\u9fff\w\s]', ' ', text)
    
    words = re.findall(r'[\u4e00-\u9fff]+|[a-zA-Z]+', text)
    
    stop_words = {'的', '了', '和', '是', '就', '都', '而', '及', '与', '着', '或', '一个', '没有', '我们', '你们', '他们', '它们', '这', '那', '这些', '那些', '什么', '怎么', '为什么', '因为', '所以', '但是', '然而', '虽然', '如果', '可以', '可能', '应该', '会', '能', '要', '在', '有', '不', '人', '上', '也', '很', '到', '说', '要', '去', '会', '着', '没有', '看', '好', '自己', '这'}
    
    filtered_words = [word for word in words if len(word) >= 2 and word not in stop_words]
    
    word_counts = Counter(filtered_words)
    
    total = sum(word_counts.values())
    if total == 0:
        return {'keywords': []}
    
    keywords = []
    for word, count in word_counts.most_common(top_n):
        tf = count / total
        idf = 1.0
        weight = tf * idf
        keywords.append({'word': word, 'weight': weight})
    
    return {'keywords': keywords}

def analyze_sentiment(text):
    positive_words = {'好', '棒', '美', '爱', '喜欢', '优秀', '精彩', '成功', '快乐', '幸福', '高兴', '满意', '赞', '支持', '感谢', '希望', '梦想', '自由', '和平', '健康', '安全', '温暖', '光明', '美好', '完美', '顺利', '胜利', '进步', '创新', '和谐', '繁荣'}
    negative_words = {'坏', '差', '丑', '恨', '讨厌', '失败', '悲伤', '痛苦', '难过', '失望', '愤怒', '糟糕', '可怕', '危险', '困难', '问题', '错误', '损失', '伤害', '破坏', '战争', '疾病', '死亡', '黑暗', '绝望', '恐惧', '焦虑', '紧张', '压力', '烦恼'}
    
    text_lower = text.lower()
    words = re.findall(r'[\u4e00-\u9fff]+|[a-zA-Z]+', text_lower)
    
    positive_count = sum(1 for word in words if word in positive_words)
    negative_count = sum(1 for word in words if word in negative_words)
    
    total = positive_count + negative_count
    if total == 0:
        score = 0.0
    else:
        score = (positive_count - negative_count) / total
    
    return {'score': score}

def translate_to_english(text):
    translations = {
        '你好': 'Hello',
        '谢谢': 'Thank you',
        '再见': 'Goodbye',
        '爱': 'Love',
        '幸福': 'Happiness',
        '快乐': 'Happy',
        '悲伤': 'Sad',
        '希望': 'Hope',
        '梦想': 'Dream',
        '成功': 'Success',
        '失败': 'Failure',
        '学习': 'Learn',
        '工作': 'Work',
        '生活': 'Life',
        '朋友': 'Friend',
        '家人': 'Family',
        '时间': 'Time',
        '金钱': 'Money',
        '健康': 'Health',
        '自由': 'Freedom',
        '和平': 'Peace',
        '美丽': 'Beautiful',
        '优秀': 'Excellent',
        '精彩': 'Wonderful',
        '困难': 'Difficult',
        '问题': 'Problem',
        '答案': 'Answer',
        '帮助': 'Help',
        '支持': 'Support',
        '理解': 'Understand',
        '相信': 'Believe',
        '努力': 'Effort',
        '坚持': 'Persist',
        '放弃': 'Give up',
        '开始': 'Start',
        '结束': 'End',
        '重要': 'Important',
        '有趣': 'Interesting',
        '无聊': 'Boring',
        '简单': 'Simple',
        '复杂': 'Complex',
        '容易': 'Easy',
        '困难': 'Hard',
        '快': 'Fast',
        '慢': 'Slow',
        '高': 'High',
        '低': 'Low',
        '大': 'Big',
        '小': 'Small',
        '多': 'Many',
        '少': 'Few',
        '好': 'Good',
        '坏': 'Bad',
        '长': 'Long',
        '短': 'Short',
        '新': 'New',
        '旧': 'Old',
        '真': 'True',
        '假': 'False',
        '对': 'Right',
        '错': 'Wrong'
    }
    
    result = []
    processed_text = text.replace('。', '. ').replace('，', ', ').replace('！', '! ').replace('？', '? ')
    
    for char in processed_text:
        if char in translations:
            result.append(translations[char])
        elif '\u4e00' <= char <= '\u9fff':
            result.append(f'[{char}]')
        else:
            result.append(char)
    
    return {'original': processed_text, 'translation': ''.join(result)}

def generate_word_cloud(text):
    text = text.lower()
    text = re.sub(r'[^\u4e00-\u9fff\w\s]', ' ', text)
    words = re.findall(r'[\u4e00-\u9fff]+|[a-zA-Z]+', text)
    
    stop_words = {'的', '了', '和', '是', '就', '都', '而', '及', '与', '着', '或', '一个', '没有', '我们', '你们', '他们', '它们', '这', '那', '这些', '那些', '什么', '怎么', '为什么', '因为', '所以', '但是', '然而', '虽然', '如果', '可以', '可能', '应该', '会', '能', '要', '在', '有', '不', '人', '上', '也', '很', '到', '说', '要', '去', '会', '着', '没有', '看', '好', '自己', '这'}
    filtered_words = [word for word in words if len(word) >= 2 and word not in stop_words]
    
    if not filtered_words:
        return {'image_base64': None}
    
    word_counts = Counter(filtered_words)
    max_count = max(word_counts.values())
    
    colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#38f9d7', '#fa709a', '#fee140']
    
    word_items = []
    for word, count in word_counts.most_common(30):
        font_size = 16 + (count / max_count) * 40
        word_items.append({'word': word, 'size': font_size, 'color': colors[hash(word) % len(colors)]})
    
    return {'words': word_items}

def process_text(action, text):
    if action == 'count':
        return count_text(text)
    elif action == 'keywords':
        return extract_keywords(text)
    elif action == 'sentiment':
        return analyze_sentiment(text)
    elif action == 'translate':
        return translate_to_english(text)
    elif action == 'wordcloud':
        return generate_word_cloud(text)
    else:
        return {'error': '未知操作'}

def on_count_click(event):
    from js import document
    text_input = document.getElementById('textInput')
    text = text_input.value.strip()
    
    if not text:
        result_content = document.getElementById('resultContent')
        result_content.innerHTML = '<p style="color: #666;">请先输入或上传文本</p>'
        return
    
    result = process_text('count', text)
    js_result = json.dumps(result)
    document.dispatchEvent(js.CustomEvent.new('pythonResult', {'detail': {'action': 'count', 'result': js_result}}))

def on_keywords_click(event):
    from js import document
    text_input = document.getElementById('textInput')
    text = text_input.value.strip()
    
    if not text:
        result_content = document.getElementById('resultContent')
        result_content.innerHTML = '<p style="color: #666;">请先输入或上传文本</p>'
        return
    
    result = process_text('keywords', text)
    js_result = json.dumps(result)
    document.dispatchEvent(js.CustomEvent.new('pythonResult', {'detail': {'action': 'keywords', 'result': js_result}}))

def on_sentiment_click(event):
    from js import document
    text_input = document.getElementById('textInput')
    text = text_input.value.strip()
    
    if not text:
        result_content = document.getElementById('resultContent')
        result_content.innerHTML = '<p style="color: #666;">请先输入或上传文本</p>'
        return
    
    result = process_text('sentiment', text)
    js_result = json.dumps(result)
    document.dispatchEvent(js.CustomEvent.new('pythonResult', {'detail': {'action': 'sentiment', 'result': js_result}}))

def on_translate_click(event):
    from js import document
    text_input = document.getElementById('textInput')
    text = text_input.value.strip()
    
    if not text:
        result_content = document.getElementById('resultContent')
        result_content.innerHTML = '<p style="color: #666;">请先输入或上传文本</p>'
        return
    
    result = process_text('translate', text)
    js_result = json.dumps(result)
    document.dispatchEvent(js.CustomEvent.new('pythonResult', {'detail': {'action': 'translate', 'result': js_result}}))

def on_wordcloud_click(event):
    from js import document
    text_input = document.getElementById('textInput')
    text = text_input.value.strip()
    
    if not text:
        result_content = document.getElementById('resultContent')
        result_content.innerHTML = '<p style="color: #666;">请先输入或上传文本</p>'
        return
    
    result = process_text('wordcloud', text)
    js_result = json.dumps(result)
    document.dispatchEvent(js.CustomEvent.new('pythonResult', {'detail': {'action': 'wordcloud', 'result': js_result}}))

def setup_event_listeners():
    from js import document
    btn_count = document.getElementById('btnCount')
    btn_count.addEventListener('click', on_count_click)
    
    btn_keywords = document.getElementById('btnKeywords')
    btn_keywords.addEventListener('click', on_keywords_click)
    
    btn_sentiment = document.getElementById('btnSentiment')
    btn_sentiment.addEventListener('click', on_sentiment_click)
    
    btn_translate = document.getElementById('btnTranslate')
    btn_translate.addEventListener('click', on_translate_click)
    
    btn_wordcloud = document.getElementById('btnWordCloud')
    btn_wordcloud.addEventListener('click', on_wordcloud_click)

setup_event_listeners()
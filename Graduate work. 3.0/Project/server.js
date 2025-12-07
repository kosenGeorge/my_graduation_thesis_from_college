const express = require('express');
const axios = require('axios');
const cors = require('cors');
const morgan = require('morgan');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(morgan('combined'));

// Обслуживаем статические файлы из корневой папки проекта
app.use(express.static('./'));

app.get('/', function(req, res) {
    res.sendfile('index.html');
  });

// Обслуживаем статические файлы из папки html_doc
app.use('/html_doc', express.static('html_doc'));

// Обслуживаем статические файлы из папки style
app.use('/style', express.static('style'));

app.post('/send-message', async (req, res) => {
    const userMessage = req.body.message;
    const apiKey = 'sk-a5d1712d64ca43379629561ed8103f8f'; // Ваш API ключ

    try {
        // Формируем тело запроса к API DeepSeek
        const data = {
            "messages": [
                {
                    "content": "You are a helpful assistant",
                    "role": "system"
                },
                {
                    "content": userMessage,
                    "role": "user"
                }
            ],
            "model": "deepseek-chat",
            "frequency_penalty": 0,
            "max_tokens": 2048,
            "presence_penalty": 0,
            "stop": null,
            "stream": false,
            "temperature": 1,
            "top_p": 1,
            "logprobs": false,
            "top_logprobs": null
        };

        // Отправляем запрос к API DeepSeek
        const response = await axios({
            method: 'post',
            url: 'https://api.deepseek.com/chat/completions',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            data: data,
        });

        // Извлекаем сообщение-ответ из ответа
        const assistantMessage = response.data.choices[0].message.content || 'No response from assistant';

        // Отправляем ответ обратно клиенту
        res.json({ assistantResponse: assistantMessage });
    } catch (error) {
        console.error('Error sending message to API:', error);
        res.status(500).json({ error: 'Failed to send message to API' });
    }
});

// Стартуем сервер
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
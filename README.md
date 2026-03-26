# IchiBot - AI Chatbot Interface

IchiBot adalah interface chatbot AI yang modern dan responsif dengan widget chat yang dapat diintegrasikan ke landing page Anda.

## Fitur

- **Landing Page Modern**: Hero section, features, dan CTA yang menarik
- **Chat Widget**: Widget chat kecil di kanan bawah seperti customer support
- **Multi Mode**: Pilih mode chat (General, Support, Sales, Custom)
- **Streaming Responses**: Respons real-time dari FastAPI backend
- **Chat History**: Riwayat percakapan tersimpan per mode
- **Error Logging**: Error handling yang detail untuk debugging
- **Responsive Design**: Tampilan optimal di desktop, tablet, dan mobile

## Struktur File

```
chatbotui/
├── landing.html          # Landing page utama
├── index.html           # Chat interface full page (opsional)
├── landing-style.css    # Styling untuk landing page dan widget
├── style.css            # Styling untuk chat interface full page
├── chatbot-widget.js    # Logic untuk chat widget
├── script.js            # Logic untuk chat interface full page
├── favicon.svg          # Icon robot IchiBot
├── .env                 # Konfigurasi (API URL)
├── .env.example         # Template konfigurasi
└── .gitignore          # Git ignore file
```

## Instalasi

1. Clone atau download repository ini
2. Copy `.env.example` menjadi `.env`
3. Update `API_URL` di file `.env` dengan endpoint FastAPI Anda:
   ```
   API_URL=http://localhost:8000/chat
   ```
4. Buka `landing.html` di browser

## Konfigurasi FastAPI Backend

Widget ini mengharapkan endpoint FastAPI dengan format:

```python
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    mode: str = "general"
    history: list = []

@app.post("/chat")
async def chat(request: ChatRequest):
    async def generate():
        # Implementasi streaming response Anda
        response = f"Response untuk mode {request.mode}: {request.message}"
        for char in response:
            yield f"data: {char}\n\n"
        yield "data: [DONE]\n\n"
    
    return StreamingResponse(generate(), media_type="text/event-stream")
```

## Format Request

```json
{
  "message": "Halo, saya butuh bantuan",
  "mode": "support",
  "history": [
    {"role": "user", "content": "Pesan sebelumnya"},
    {"role": "bot", "content": "Respons sebelumnya"}
  ]
}
```

## Mode Chat

- **General Chat** (💬): Percakapan umum dan bantuan dasar
- **Customer Support** (🛠️): Bantuan teknis dan dukungan pelanggan
- **Sales Inquiry** (💼): Informasi produk dan penjualan
- **Custom Mode** (⚙️): Mode khusus sesuai kebutuhan

## Keamanan

- API URL disimpan di file `.env` yang tidak di-commit ke git
- File `.env` sudah ditambahkan ke `.gitignore`
- Gunakan `.env.example` sebagai template untuk deployment

## Customization

### Mengubah Warna Tema
Edit file `landing-style.css` dan ubah gradient colors:
```css
background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%);
```

### Mengubah Ukuran Widget
Edit di `landing-style.css`:
```css
.chat-widget {
    width: 380px;
    height: 600px;
}
```

### Menambah Mode Baru
Edit `chatbot-widget.js` dan tambahkan di `modeConfig`:
```javascript
const modeConfig = {
    'newmode': { title: '🎯 New Mode', icon: '🎯' }
};
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## License

MIT License - Silakan gunakan untuk proyek Anda

## Support

Untuk pertanyaan atau masalah, silakan buka issue di repository ini.
